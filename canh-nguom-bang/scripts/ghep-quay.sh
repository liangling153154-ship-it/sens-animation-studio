# bash scripts/ghep-quay.sh → ban-nhap/Nguom-Bang-chui-hang-8s-15fps-v2.mp4 và tờ xem nhanh ban-nhap/to-quay.jpg
cd "$(dirname "$0")/.." || exit 1; F=ban-nhap/Nguom-Bang-chui-hang-8s-15fps-v2.mp4; n=$(ls ban-nhap/khung-quay/*.jpg | wc -l); [ "$n" = 120 ] || { echo "moi co $n khung"; exit 1; }
ffmpeg -v error -y -framerate 15 -i ban-nhap/khung-quay/%05d.jpg -i ban-nhap/tieng-quay.wav -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart $F
ffmpeg -v error -y -i $F -vf "select='not(mod(n,5))',scale=190:-1,tile=12x2" -frames:v 1 -q:v 2 ban-nhap/to-quay.jpg
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -show_entries format=duration,size -of compact $F
