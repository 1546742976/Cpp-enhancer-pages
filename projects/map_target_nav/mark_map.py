"""Create a colored annotation layer for Nav2's original grayscale map."""
import argparse
import cv2

parser = argparse.ArgumentParser()
parser.add_argument("map")
parser.add_argument("output")
parser.add_argument("--pixel", nargs=2, type=int, default=(210, 143), metavar=("U", "V"))
args = parser.parse_args()
image = cv2.imread(args.map, cv2.IMREAD_COLOR)
if image is None:
    parser.error("cannot read map")
u, v = args.pixel
if not (4 <= u < image.shape[1] - 4 and 4 <= v < image.shape[0] - 4):
    parser.error("marker must fit inside the image")
# 红点只画在副本中；Nav2 始终加载原始占据地图。
cv2.circle(image, (u, v), 4, (0, 0, 255), -1)
if not cv2.imwrite(args.output, image):
    parser.error("cannot write annotated map")
