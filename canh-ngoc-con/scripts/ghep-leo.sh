# bash scripts/ghep-leo.sh → ban-nhap/Ngoc-Con-quay-thu-10s-15fps.mp4 và tờ xem nhanh ban-nhap/to-leo.jpg
cd "$(dirname "$0")/.." || exit 1; n=$(ls ban-nhap/khung-leo/*.jpg | wc -l); [ "$n" = 150 ] || { echo "moi co $n khung"; exit 1; }
ffmpeg -v error -y -framerate 15 -i ban-nhap/khung-leo/%05d.jpg -i ban-nhap/tieng-leo.wav -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart ban-nhap/Ngoc-Con-quay-thu-10s-15fps.mp4
ffmpeg -v error -y -i ban-nhap/Ngoc-Con-quay-thu-10s-15fps.mp4 -vf "select='not(mod(n,6))',scale=300:-1,tile=9x3" -frames:v 1 -q:v 2 ban-nhap/to-leo.jpg
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -show_entries format=duration,size -of compact ban-nhap/Ngoc-Con-quay-thu-10s-15fps.mp4
