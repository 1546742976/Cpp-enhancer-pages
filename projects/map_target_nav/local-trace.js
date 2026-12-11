// The node records action feedback. The command adds the selected map and goal
// before the CSV header so recordings can be matched even after a file rename.
function localGoalCommand(u, v) {
  return `(
  set -e
  cd ~/map_target_ws
  source /opt/ros/humble/setup.bash
  source install/setup.bash
  export ROS_DOMAIN_ID=46 ROS_LOCALHOST_ONLY=1
  map="$(ros2 pkg prefix --share nav2_bringup)/maps/turtlebot3_world.pgm"
  run="$(mktemp -d "$PWD/goal-${u}-${v}-XXXXXX")"
  python3 src/map_target_nav/mark_map.py "$map" "$run/target.png" --pixel ${u} ${v}
  status=0
  ros2 run map_target_nav navigate "$run/target.png" --ros-args \\
    -p use_sim_time:=true -p "trace_file:=$run/feedback.csv" || status=$?
  if [ -s "$run/feedback.csv" ]; then
    { echo '# turtlebot3_world pixel=${u},${v}'; cat "$run/feedback.csv"; } > "$run/goal-${u}-${v}.csv"
    echo "请导入 $run/goal-${u}-${v}.csv"
  fi
  exit "$status"
)`;
}

function readLocalTrace(text, point) {
  const lines = text.trim().split(/\r?\n/);
  let tagged = false;
  if (lines[0]?.startsWith('#')) {
    const tag = /^# turtlebot3_world pixel=(\d+),(\d+)$/.exec(lines.shift());
    if (!tag) throw new Error('地图或目标标记无法识别。请使用本页生成的命令。');
    if (+tag[1] !== point[0] || +tag[2] !== point[1])
      throw new Error('文件目标为 ('+tag[1]+', '+tag[2]+')，请先在地图上选中该红点。');
    tagged = true;
  }
  if (lines.shift() !== 'seconds,x,y,distance_remaining,recoveries,status')
    throw new Error('表头不匹配，请选择导航节点输出的 CSV。');
  const run = {pixel:point.slice(), frames:[], accepted:null, status:null, end:0};
  let previous = 0;
  for (const [index,line] of lines.entries()) {
    const fields = line.split(',');
    const numeric = s => s.trim() !== '' && Number.isFinite(Number(s));
    const t = Number(fields[0]), status = fields[5];
    const invalid = () => new Error('第 '+(index+(tagged?3:2))+' 行的时间、反馈数值或动作记录无效。');
    if (fields.length!==6 || !numeric(fields[0]) || t<previous || run.status) throw invalid();
    previous=t;
    if (status==='FEEDBACK') {
      if (!fields.slice(1,5).every(numeric)) throw invalid();
      const frame=fields.slice(0,5).map(Number);
      if (frame[3]<0 || !Number.isInteger(frame[4]) || frame[4]<0) throw invalid();
      run.frames.push(frame);
    } else {
      if (fields.slice(1,5).some(s=>s!=='')) throw invalid();
      if (status==='ACCEPTED' && run.accepted===null) run.accepted=t;
      else if (['SUCCEEDED','ABORTED','CANCELED','UNKNOWN'].includes(status)) {
        run.status=status;run.end=t;
      } else throw invalid();
    }
  }
  if (!run.frames.length || run.accepted===null || !run.status)
    throw new Error('录制缺少位置反馈、接受记录或最终状态，请等待导航结束后重新导入。');
  return {run,tagged};
}
