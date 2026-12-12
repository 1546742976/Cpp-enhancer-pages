// Browser exercises use standard C++; native labs below use the actual tools.
// Shared by both Jazzy labs on a fresh Ubuntu Noble installation.
const jazzySource = ['Ubuntu 24.04 · 首次配置 ROS 2 软件源（已配置可跳过）', `sudo apt-get update
sudo apt-get install -y ca-certificates curl software-properties-common
sudo add-apt-repository -y universe
sudo install -d /usr/share/keyrings
curl -fsSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key | sudo tee /usr/share/keyrings/ros-archive-keyring.gpg >/dev/null
echo 'deb [signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] https://mirrors.tuna.tsinghua.edu.cn/ros2/ubuntu noble main' | sudo tee /etc/apt/sources.list.d/ros2.list
sudo apt-get update`];
const engineeringLabs = [
  {
    name:'CMake', title:'CMake · 从配置到链接', url:'https://cmake.org/cmake/help/latest/command/target_link_libraries.html',
    concept:'CMake 在配置阶段读取 CMakeLists.txt，生成构建系统。构建阶段才调用编译器和链接器。以目标为单位声明源码、语言标准及依赖，构建工具就能安排编译和链接顺序。',
    reason:'target_link_libraries(app PRIVATE mathlib) 让 app 使用 mathlib 的构建要求；PUBLIC 还会把依赖传给下游，INTERFACE 只给下游使用。若库的公开头文件暴露某个依赖的类型，应考虑让使用者也获得它的使用要求。',
    pitfall:'包含头文件只让编译器看见声明。实现放在另一个库里时，还要让最终目标链接该库。',
    task:'输入一行依赖作用域 PRIVATE、PUBLIC 或 INTERFACE，输出两个整数，依次表示当前目标和下游目标是否使用此依赖（1 或 0）。',
    tests:['PRIVATE|1 0','PUBLIC|1 1','INTERFACE|0 1'],
    demo:'string scope = "PUBLIC";\n// 当前目标使用 PRIVATE 和 PUBLIC 依赖。\ncout << (scope != "INTERFACE");', expected:'1',
    solution:'string scope;\ncin >> scope;\n// 分别检查目标自身与使用者的依赖要求。\ncout << (scope != "INTERFACE") << " " << (scope != "PRIVATE");',
    trace:['样例 PRIVATE 给当前目标带来链接依赖，第一位为 1。','它不将此项声明为公开使用要求，第二位为 0。'], headers:['string'],
    native:'本地需要 CMake 3.16 或更高版本和 C++ 编译器。在同一目录创建以下三个文件，再执行构建命令。',
    files:[
      ['CMakeLists.txt','cmake_minimum_required(VERSION 3.16)\nproject(lesson LANGUAGES CXX)\nadd_library(mathlib math.cpp)\nadd_executable(app main.cpp)\ntarget_compile_features(app PRIVATE cxx_std_17)\ntarget_link_libraries(app PRIVATE mathlib)'],
      ['math.cpp','int twice(int x) { return 2 * x; }'],
      ['main.cpp','#include <iostream>\nint twice(int);\nint main() { std::cout << twice(3) << "\\n"; }'],
      ['在工程目录运行','cmake -S . -B build\ncmake --build build\n./build/app   # Linux 单配置构建，输出 6']]
  },
  {
    name:'OpenCV', title:'OpenCV · 灰度图与阈值分割',url:'https://docs.opencv.org/4.x/db/d8e/tutorial_threshold.html',
    concept:'灰度图每个像素记录一个亮度值。对于 CV_8UC1 图像，每个像素占一个字节、只有一个通道。二值分割把亮度大于阈值的像素标为前景，其余标为背景。',
    reason:'cv::Mat 保存行、列、像素类型和数据引用。灰度图用行列顺序访问。对整张图调用 cv::threshold，可以生成同尺寸的掩膜，后续用 countNonZero 统计前景面积。',
    pitfall:'THRESH_BINARY 使用严格大于。像素恰好等于阈值时输出 0。读取外部文件后先检查 empty()，彩色图应先转为灰度。',
    task:'输入阈值 T，随后输入若干个 0 至 255 的灰度值，输出二值分割后的前景像素数。',
    tests:['100 99 100 101 255|2','0 0 1|1','255 255 0|0'],
    demo:'int value = 100, threshold = 100;\n// 与 THRESH_BINARY 一样，等于阈值时仍是背景。\ncout << (value > threshold ? 255 : 0);',expected:'0',
    solution:'int threshold, pixel, count = 0;\ncin >> threshold;\nwhile (cin >> pixel) {\n    if (pixel > threshold) ++count; // 只累计前景。\n}\ncout << count;',
    trace:['99 和 100 没有超过 100，前景计数保持 0。','101 与 255 各使计数增加 1，最后为 2。'],headers:[],
    native:'Ubuntu 24.04，C++17。用 2×2 的灰度图验证阈值边界，独立目录中只需一个 main.cpp。',
    files:[
      ['安装核心与图像处理开发包','sudo apt-get update\nsudo apt-get install -y g++ libopencv-core-dev libopencv-imgproc-dev'],
      ['main.cpp','#include <opencv2/core.hpp>\n#include <opencv2/imgproc.hpp>\n#include <iostream>\nint main() {\n    cv::Mat gray = (cv::Mat_<unsigned char>(2,2) << 99,100,101,255);\n    cv::Mat mask;\n    cv::threshold(gray, mask, 100, 255, cv::THRESH_BINARY);\n    std::cout << cv::countNonZero(mask) << "\\n";\n}'],['在 main.cpp 所在目录编译并运行','c++ -std=c++17 main.cpp -I/usr/include/opencv4 -lopencv_imgproc -lopencv_core -o pixels\n./pixels'],
      ['实测标准输出','2']]
  },
  {
    name:'Eigen',title:'Eigen · 矩阵乘法与坐标变换',url:'https://libeigen.gitlab.io/eigen/docs-nightly/group__TutorialMatrixClass.html',
    concept:'Eigen 用 Matrix2d 表示固定的 2×2 双精度矩阵，用 Vector2d 表示二维列向量。矩阵乘列向量时，每个输出分量都是矩阵一行与向量的点积。',
    reason:'二维平面逆时针旋转 90° 的矩阵两行分别是 (0,−1) 和 (1,0)。代入列向量 (x,y)，可得新坐标 (−y,x)。这种线性变换保留长度，连续旋转四次回到原坐标。',
    pitfall:'矩阵乘法 R*p 与按元素相乘不同。前者要求内维匹配，坐标还必须使用一致的轴方向和单位。',
    task:'输入二维点的整数坐标 x y（绝对值至多 1000），输出绕原点逆时针旋转 90° 后的坐标。',
    tests:['2 3|-3 2','0 0|0 0','-2 5|-5 -2'],
    demo:'int x = 2, y = 3;\n// 旋转矩阵的两行分别求出横、纵坐标。\ncout << -y << " " << x;',expected:'-3 2',
    solution:'int x, y;\ncin >> x >> y;\n// 使用原始坐标计算两个分量。\ncout << -y << " " << x;',
    trace:['第一行与 (2,3) 点积得到 0×2−3=−3。','第二行得到 2，结果为 (−3,2)。'],headers:[],
    native:'Ubuntu 24.04，C++17。在同一目录保存 main.cpp 和 CMakeLists.txt。Eigen 的矩阵运算由头文件提供，导入目标提供正确的包含目录。',
    files:[
      ['安装构建工具和头文件','sudo apt-get update\nsudo apt-get install -y build-essential cmake libeigen3-dev'],
      ['main.cpp','#include <Eigen/Core>\n#include <iostream>\nint main() {\n    Eigen::Matrix2d rotation;\n    rotation << 0, -1, 1, 0;\n    const Eigen::Vector2d p(2, 3);\n    std::cout << (rotation * p).transpose() << "\\n";\n}'],['CMakeLists.txt','cmake_minimum_required(VERSION 3.16)\nproject(rotation LANGUAGES CXX)\nfind_package(Eigen3 REQUIRED NO_MODULE)\nadd_executable(rotation main.cpp)\ntarget_compile_features(rotation PRIVATE cxx_std_17)\ntarget_link_libraries(rotation PRIVATE Eigen3::Eigen)'],['在工程目录运行','cmake -S . -B build\ncmake --build build\n./build/rotation'],
      ['实测标准输出（空格用于对齐）','-3  2']]
  },
  {
    name:'ROS 2',title:'ROS 2 · 节点、话题与消息',url:'https://docs.ros.org/en/jazzy/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Cpp-Publisher-And-Subscriber.html',
    concept:'本课使用 ROS 2 Jazzy。节点通过有类型的话题交换消息。发布者和订阅者需要匹配话题名称、消息类型以及兼容的 QoS。执行器 spin() 分派已就绪的回调。',
    reason:'例如订阅读数时使用 KeepLast 深度 3，接收历史只保留有限个样本。网页练习单独模拟同一实例连续到达、尚未被取走的读数；本地实验则使用真正的 rclcpp 订阅者。',
    pitfall:'队列深度描述保留历史的上限。实际回调次数还取决于消息到达时机、执行器和 QoS。',
    task:'输入缓存深度 k（1 至 20），其后输入至少一个整数读数。模拟尚未消费的 KeepLast 队列，按从旧到新的顺序输出留下的读数。',
    tests:['2 10 20 30|20 30','1 9 8|8','4 6 7|6 7'],
    demo:'deque<int> samples{10, 20};\nsamples.push_back(30);\n// 缓存深度为 2，移除最旧的样本。\nsamples.pop_front();\ncout << samples.front();',expected:'20',
    solution:'int depth, value;\ncin >> depth;\ndeque<int> samples;\nwhile (cin >> value) {\n    samples.push_back(value);\n    // 超过 KeepLast 深度时先丢弃最早收到的样本。\n    if ((int)samples.size() > depth) samples.pop_front();\n}\nfor (int sample : samples) cout << sample << " ";',
    trace:['先收到 10、20，缓存变成 [10,20]。','收到 30 后淘汰 10，留下 [20,30]。'],headers:['deque'],
    native:'Ubuntu 24.04、ROS 2 Jazzy、Bash。终端 A 从空工作区构建并保持订阅者运行；终端 B 等待订阅者匹配后再发送一条消息。',
    files:[jazzySource,
      ['安装编译器、ROS 2 和工作区工具','sudo apt-get install -y build-essential cmake python3-colcon-common-extensions ros-jazzy-ros-base'],
      ['终端 A · 在新的工作区创建包','source /opt/ros/jazzy/setup.bash\nmkdir -p ~/cpp-labs/ros_ws/src && cd ~/cpp-labs/ros_ws/src\nros2 pkg create --build-type ament_cmake --dependencies rclcpp std_msgs -- sensor_lab\ncd ..'],['src/sensor_lab/src/listener.cpp','#include <memory>\n#include <rclcpp/rclcpp.hpp>\n#include <std_msgs/msg/int32.hpp>\nint main(int argc, char** argv) {\n    rclcpp::init(argc, argv);\n    auto node = std::make_shared<rclcpp::Node>("reader");\n    using Reading = std_msgs::msg::Int32;\n    auto sub = node->create_subscription<Reading>("reading", 3,\n        [node](Reading::ConstSharedPtr msg) {\n            RCLCPP_INFO(node->get_logger(), "reading=%d", msg->data);\n        });\n    rclcpp::spin(node);\n    rclcpp::shutdown();\n}'],['在生成的 CMakeLists.txt 的 ament_package() 前加入','add_executable(listener src/listener.cpp)\nament_target_dependencies(listener rclcpp std_msgs)\ninstall(TARGETS listener DESTINATION lib/${PROJECT_NAME})'],['终端 A · 从工作区根目录构建并运行','cd ~/cpp-labs/ros_ws\ncolcon build --packages-select sensor_lab\nsource install/setup.bash\nexport ROS_DOMAIN_ID=42 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST\nros2 run sensor_lab listener'],['终端 B · 发布一条读数','source /opt/ros/jazzy/setup.bash\nexport ROS_DOMAIN_ID=42 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST\nros2 topic pub --once -w 1 /reading std_msgs/msg/Int32 "{data: 42}"'],
      ['实测输出','Summary: 1 package finished\n终端 B：publishing #1: std_msgs.msg.Int32(data=42)\n终端 A：[reader]: reading=42\n按 Ctrl+C 结束订阅。']]
  },
  {
    name:'Nav2',title:'Nav2 · 导航动作与反馈',url:'https://docs.nav2.org/jazzy/getting_started/nav2_behavior_trees/',
    concept:'在 ROS 2 中，一次导航任务可以通过 NavigateToPose 动作表达。客户端提供带坐标系的目标位姿；服务器先决定是否接受，再发送反馈，最终报告成功、取消或失败。',
    reason:'Nav2 的行为树可协调全局规划、路径跟踪和恢复行为。反馈中的 distance_remaining 用于观察进展；客户端要读最终 action 状态才能确认成功。重规划时剩余距离可能增加。',
    pitfall:'目标被接受仅表示任务开始。把剩余距离变成 0 直接当作成功，会漏掉取消或失败的结果。',
    task:'输入简化的动作记录：ACCEPT 后可跟任意个整数反馈（剩余厘米），最后可有 SUCCEEDED、ABORTED 或 CANCELED。仅有 REJECT 表示拒绝。输出终态；已接受但尚无终态则输出 RUNNING，拒绝输出 REJECTED。',
    tests:['ACCEPT 80 0|RUNNING','ACCEPT 90 30 SUCCEEDED|SUCCEEDED','ACCEPT 0 ABORTED|ABORTED','REJECT|REJECTED','ACCEPT CANCELED|CANCELED'],
    demo:'string event = "0";\n// 改为 SUCCEEDED，对比距离反馈和终态事件。\nstring status = "RUNNING";\nif (event == "SUCCEEDED") status = event;\ncout << status;',expected:'RUNNING',
    solution:'string event;\ncin >> event;\nstring status = event == "REJECT" ? "REJECTED" : "RUNNING";\nwhile (cin >> event) {\n    // 距离反馈不覆盖动作状态。\n    if (event == "SUCCEEDED" || event == "ABORTED" || event == "CANCELED") status = event;\n}\ncout << status;',
    trace:['收到 ACCEPT 后状态为 RUNNING。','反馈 80、0 只描述剩余距离，尚未收到结果，输出 RUNNING。'],headers:['string'],
    native:'Ubuntu 24.04、ROS 2 Jazzy。使用 Nav2 自带的 TurtleBot 3 地图与 loopback 仿真器。它将速度命令积分为里程计与 TF；规划器、控制器和导航动作服务器在本机实际运行。两个终端使用相同的本机发现范围与域编号。',
    files:[jazzySource,
      ['安装 Nav2 与仿真依赖','sudo apt-get install -y ros-jazzy-ros-base ros-jazzy-nav2-bringup ros-jazzy-nav2-loopback-sim ros-jazzy-nav2-minimal-tb3-sim'],
      ['终端 A · 启动无界面仿真',`source /opt/ros/jazzy/setup.bash
export ROS_DOMAIN_ID=43 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST
ros2 launch nav2_bringup tb3_loopback_simulation.launch.py use_rviz:=False
# 等到出现 Loopback simulator initialized，再在终端 B 设置起点。`],
      ['终端 B · 在默认地图设置起点',`source /opt/ros/jazzy/setup.bash
export ROS_DOMAIN_ID=43 ROS_AUTOMATIC_DISCOVERY_RANGE=LOCALHOST
ros2 topic pub --once -w 1 /initialpose geometry_msgs/msg/PoseWithCovarianceStamped "{header: {frame_id: map}, pose: {pose: {position: {x: -0.5, y: 2.0}, orientation: {w: 1.0}}}}"
# 终端 A 应显示 Received initial pose!；若未出现，重新执行上面的发布命令。
ros2 lifecycle get /bt_navigator
# 若仍在启动，稍后再查询。等到 active [3] 再发送目标。`],
      ['终端 B · 导航到前方 1 米处并查看反馈',`ros2 action info /navigate_to_pose
ros2 action send_goal --feedback /navigate_to_pose nav2_msgs/action/NavigateToPose "{pose: {header: {frame_id: map}, pose: {position: {x: 0.5, y: 2.0}, orientation: {w: 1.0}}}}"`],
      ['本机仿真实测 · 反馈节选','Goal accepted with ID: …\ndistance_remaining: 1.0683339834213257\n…\ndistance_remaining: 0.2707104980945587\nResult:\n    error_code: 0\nGoal finished with status: SUCCEEDED'],
      ['如何核对结果','距离单位为米，取自规划路径。每次反馈数值可能不同；进入目标容差后即可成功。以最终 SUCCEEDED 和 error_code: 0 验收。返回终端 A，按 Ctrl+C 停止仿真。']]
  }
];
const engineeringGuide={
  CMake:'只考虑当前目标是否使用这项依赖。把作用域改成 INTERFACE，再比较 PRIVATE 和 PUBLIC 对当前目标与下游各有什么影响。',
  OpenCV:'先从恰好等于阈值的灰度像素开始。把灰度值加一，比较二值化前后的结果，找出前景判定的边界。',
  Eigen:'先在坐标纸上画出原向量和旋转后的向量，再核对两个分量的顺序和符号。用一个落在坐标轴上的点检查方向。',
  'ROS 2':'网页用容量为 2 的队列表示尚未取走的读数。新读数 30 到达后，预测哪个元素会被移除，哪个元素成为队首。',
  Nav2:'对比距离反馈与最终结果事件。把字符串 0 换成 SUCCEEDED，观察什么事件才让程序离开 RUNNING 状态。'
};
const engineeringStart = problems.length;
for(const lab of engineeringLabs){
  const complexity=lab.name==='ROS 2'?['O(n)，扫描全部读数。','O(k)，保存最近的读数。']:
    ['OpenCV','Nav2'].includes(lab.name)?['O(n)，扫描输入。','O(1)，输入标记长度有界。']:['O(1)。','O(1)。'];
  addPractice('官方文档',lab.name,lab.url,lab.title,lab.name,lab.task,lab.tests,{...lab,method:lab.reason},
    engineeringGuide[lab.name],lab.demo,lab.expected,
    lab.pitfall,lab.solution,lab.trace,...complexity,lab.headers);
}

const syntaxRules=[
  [[32,58,60,67,0],'F.16','rf-in','设计只读输入参数时，小整数等廉价类型可按值传递，较大的对象可用 const 引用避免复制。'],
  [[39],'F.17','rf-inout','要让交换函数改变调用方的两个变量，形参需绑定到原对象，例如 int&。'],
  [[36],'T.10','rt-concepts','比较模板需要元素支持比较。可以用 concept 把这个要求写进接口。'],
  [[30,57,33,34,35],'C.2','rc-struct','如果坐标等成员之间有必须维护的约束，可用 class 封装修改入口；独立的数据字段可以用 struct。'],
  [[40,41,61,62,119],'R.21','rr-unique','先确认是否真的需要共同拥有。单一所有者使用 unique_ptr，移交时显式移动。'],
  [[42,63],'R.24','rr-weak_ptr','画出对象之间的所有权边；反向观察关系可以使用 weak_ptr，避免强引用成环。'],
  [[31,56,48,55,68,117,118],'R.1','rr-raii','把获取和释放放在同一个管理对象的生命周期中，提前返回时也能自动清理。'],
  [[37,59],'F.53','rf-value-capture','回调如果可能比创建它的作用域活得更久，捕获局部引用前要核对对象寿命。'],
  [[43,38,47,3,44,64,46],'ES.71','res-for-range','只需按顺序读取容器时优先考虑范围 for；需要位置或删除元素时再显式控制迭代器。'],
  [[49,50,51,52,53,54],'CP.2','rconc-races','多个线程访问同一份数据且至少一个线程写入时，检查是否通过互斥或其他同步建立了顺序。']
];
