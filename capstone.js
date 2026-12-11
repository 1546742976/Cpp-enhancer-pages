// Keep the project after existing lessons so saved IDs still point to the same tasks.
const capstoneId=problems.length;
const capstoneTitle='地图目标导航 · 从像素到最短路径';
const capstoneTask='输入行数 h、列数 w（1 至 50），接着输入 h 行地图。S 是唯一的起点，R 是唯一的红点，# 是障碍，. 是空地。原点在左下角，每格边长 1 米。先输出红点格子中心的世界坐标 x、y，再输出从 S 四向走到 R 的最少步数，不可达时输出 -1。';
const capstoneConcept='把导航目标作为一份独立任务。视觉端找到红点，取出行 r、列 c；坐标变换得到地图上的格子中心。规划端在同一份地图快照上搜索，避免读到一半时地图被其他线程改写。最后用任务编号匹配导航反馈。';
const capstoneTrace=['地图高 3，红点位于第 0 行第 2 列。按格子中心计算，x = 2.5，y = 3 − 0 − 0.5 = 2.5。','从 S 出发，第一行中间有障碍。沿下一行绕过障碍，再向上到 R，距离依次为 1、2、3、4。'];
const gridSearch=`#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

struct Cell { int r, c; };

void plan(const vector<string>& map) {
    int h = map.size(), w = map[0].size();
    Cell start{}, goal{};
    for (int r = 0; r < h; ++r)
        for (int c = 0; c < w; ++c) {
            if (map[r][c] == 'S') start = {r,c};
            if (map[r][c] == 'R') goal = {r,c};
        }
    // 行号向下增大，世界坐标 y 向上增大
    cout << goal.c + 0.5 << " " << h - goal.r - 0.5 << " ";
    vector<vector<int>> dist(h, vector<int>(w, -1));
    queue<Cell> pending;
    pending.push(start);
    dist[start.r][start.c] = 0;
    const Cell moves[] = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!pending.empty()) {
        Cell cur = pending.front();
        pending.pop();
        for (Cell d : moves) {
            int r = cur.r + d.r, c = cur.c + d.c;
            if (r < 0 || r >= h || c < 0 || c >= w) continue;
            if (map[r][c] == '#' || dist[r][c] != -1) continue;
            // 每步代价相同，首次入队就确定最短距离
            dist[r][c] = dist[cur.r][cur.c] + 1;
            pending.push({r,c});
        }
    }
    cout << dist[goal.r][goal.c];
}
`;
problems.push([capstoneTitle,capstoneTask,
  '3 3\nS#R\n...\n###|2.5 2.5 4','1 2\nSR|1.5 0.5 1','2 2\nS#\n#R|1.5 0.5 -1',
  '3 1\nR\n.\nS|0.5 2.5 2','2 4\n...S\nR...|0.5 0.5 4','1 3\nR#S|0.5 0.5 -1']);
lessons.push([capstoneConcept,capstoneTrace.join(' ')]);
const capstoneHint='扫描地图定位 S、R。翻转行坐标并加半格偏移，再用队列逐层扩展，距离数组初值为 -1。';
demos.push({
  reason:'用值类型 Cell 保存位置，队列保存待扩展的格子。各步代价都为 1，广度优先搜索能得到最少步数。打开仿真项目，可以继续核对 OpenCV、Eigen、ROS 2 和 Nav2 的实际输入输出。',
  pitfall:'网页练习采用单位格和固定原点。运行真实地图时要读取分辨率和原点位姿，并单独检查导航动作的终态。',
  guide:'把第二行中间改成 #，观察目标坐标与可达性各自怎样变化。',
  code:gridSearch+`int main() {
    plan({"S#R", "...", "###"}); // 改动障碍后再次运行
}`,expected:'2.5 2.5 4',hint:capstoneHint
});
solutions.push({method:capstoneHint,trace:capstoneTrace,time:'O(h × w)，每格最多入队一次。',space:'O(h × w)，保存距离和待访问格子。',
  code:gridSearch+`int main() {
    int h, w;
    cin >> h >> w;
    vector<string> map(h);
    for (auto& row : map) cin >> row;
    plan(map);
}`});
