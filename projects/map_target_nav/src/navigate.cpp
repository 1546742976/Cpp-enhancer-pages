#include <chrono>
#include <cmath>
#include <exception>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>
#include <Eigen/Geometry>
#include <opencv2/imgcodecs.hpp>
#include <opencv2/imgproc.hpp>
#include <nav2_msgs/action/navigate_to_pose.hpp>
#include <nav_msgs/msg/occupancy_grid.hpp>
#include <rclcpp/rclcpp.hpp>
#include <rclcpp_action/rclcpp_action.hpp>

using namespace std::chrono_literals;
using Grid = nav_msgs::msg::OccupancyGrid;
using Navigate = nav2_msgs::action::NavigateToPose;

cv::Point2d detect(const cv::Mat& image) {
    cv::Mat mask, labels, stats, centers;
    // OpenCV 彩图按 BGR 排列。灰度底图的三个通道相等，只有标记为红色。
    cv::inRange(image, cv::Scalar(0, 0, 200), cv::Scalar(50, 50, 255), mask);
    int count = cv::connectedComponentsWithStats(mask, labels, stats, centers);
    if (count != 2) throw std::runtime_error("expected exactly one red component");
    return {centers.at<double>(1, 0), centers.at<double>(1, 1)};
}

int navigate(const std::string& filename) {
    auto image = cv::imread(filename);
    if (image.empty()) throw std::runtime_error("cannot read annotated map");
    auto pixel = detect(image);
    auto node = std::make_shared<rclcpp::Node>("map_target_nav");
    rclcpp::executors::SingleThreadedExecutor executor;
    executor.add_node(node);
    Grid::ConstSharedPtr grid;
    // 地图在节点启动前已发布，通过 transient_local 读取最近一次地图。
    auto subscription = node->create_subscription<Grid>("/map",
        rclcpp::QoS(1).transient_local().reliable(),
        [&](Grid::ConstSharedPtr msg) { grid = msg; });
    auto deadline = std::chrono::steady_clock::now() + 15s;
    while (rclcpp::ok() && !grid && std::chrono::steady_clock::now() < deadline) {
        executor.spin_once(200ms);
    }
    if (!grid) throw std::runtime_error("timed out waiting for /map");
    const auto& info = grid->info;
    if (info.width != static_cast<unsigned>(image.cols) ||
        info.height != static_cast<unsigned>(image.rows))
        throw std::runtime_error("image and map dimensions differ");
    int column = std::lround(pixel.x);
    int row = image.rows - 1 - std::lround(pixel.y);
    if (grid->data.at(row * info.width + column) != 0)
        throw std::runtime_error("target cell is occupied or unknown");

    // 图片行向下增长。翻转行号，取栅格中心，再应用地图原点的旋转和平移。
    Eigen::Vector2d local(pixel.x + 0.5, image.rows - pixel.y - 0.5);
    const auto& origin = info.origin;
    const auto& q = origin.orientation;
    double yaw = std::atan2(2*(q.w*q.z + q.x*q.y), 1-2*(q.y*q.y + q.z*q.z));
    Eigen::Vector2d target = Eigen::Rotation2Dd(yaw) * (local * info.resolution)
        + Eigen::Vector2d(origin.position.x, origin.position.y);
    std::cout << std::fixed << std::setprecision(3)
              << "pixel=(" << pixel.x << ", " << pixel.y << ") "
              << grid->header.frame_id << "=(" << target.x() << ", " << target.y()
              << ") m" << std::endl;

    auto client = rclcpp_action::create_client<Navigate>(node, "/navigate_to_pose");
    if (!client->wait_for_action_server(10s)) throw std::runtime_error("Nav2 unavailable");
    Navigate::Goal goal;
    goal.pose.header.frame_id = grid->header.frame_id;
    goal.pose.header.stamp = node->now();
    goal.pose.pose.position.x = target.x();
    goal.pose.pose.position.y = target.y();
    goal.pose.pose.orientation.w = 1.0;
    rclcpp_action::Client<Navigate>::SendGoalOptions options;
    // 使用节点时钟记录回调时刻，与仿真时间同步。只记录 map 坐标系的反馈。
    auto trace_path = node->declare_parameter<std::string>("trace_file", "");
    std::ofstream trace;
    if (!trace_path.empty()) {
        trace.open(trace_path);
        if (!trace) throw std::runtime_error("cannot open trace_file");
        trace << "seconds,x,y,distance_remaining,recoveries,status\n" << std::fixed
              << std::setprecision(6);
    }
    auto start = node->now();
    bool reported = false;
    options.feedback_callback = [&](auto, std::shared_ptr<const Navigate::Feedback> feedback) {
        if (trace.is_open() && feedback->current_pose.header.frame_id == grid->header.frame_id) {
            const auto& p = feedback->current_pose.pose.position;
            trace << (node->now() - start).seconds() << ',' << p.x << ',' << p.y << ','
                  << feedback->distance_remaining << ',' << feedback->number_of_recoveries
                  << ",FEEDBACK\n";
        }
        if (!reported && feedback->distance_remaining > 0) {
            std::cout << "distance_remaining=" << feedback->distance_remaining << " m" << std::endl;
            reported = true;
        }
    };
    auto sent = client->async_send_goal(goal, options);
    if (executor.spin_until_future_complete(sent, 10s) != rclcpp::FutureReturnCode::SUCCESS)
        throw std::runtime_error("goal acknowledgement timeout");
    auto handle = sent.get();
    if (!handle) throw std::runtime_error("goal rejected");
    if (trace.is_open()) trace << (node->now() - start).seconds() << ",,,,,ACCEPTED\n";
    std::cout << "goal accepted" << std::endl;
    auto result = client->async_get_result(handle);
    if (executor.spin_until_future_complete(result, 90s) != rclcpp::FutureReturnCode::SUCCESS) {
        auto cancel = client->async_cancel_goal(handle);
        executor.spin_until_future_complete(cancel, 5s);
        throw std::runtime_error("result timeout; requested cancellation");
    }
    auto outcome = result.get();
    bool success = outcome.code == rclcpp_action::ResultCode::SUCCEEDED;
    const char* status = success ? "SUCCEEDED" :
        outcome.code == rclcpp_action::ResultCode::ABORTED ? "ABORTED" :
        outcome.code == rclcpp_action::ResultCode::CANCELED ? "CANCELED" : "UNKNOWN";
    if (trace.is_open()) trace << (node->now() - start).seconds() << ",,,,," << status << '\n';
    std::cout << "result=" << status << std::endl;
    return success ? 0 : 1;
}

int main(int argc, char** argv) {
    rclcpp::init(argc, argv);
    int code = 1;
    try {
        auto args = rclcpp::remove_ros_arguments(argc, argv);
        if (args.size() != 2) throw std::runtime_error("usage: navigate <annotated.png>");
        code = navigate(args[1]);
    } catch (const std::exception& e) {
        std::cerr << e.what() << '\n';
    }
    rclcpp::shutdown();
    return code;
}
