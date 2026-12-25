import subprocess, numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i','ban-nhap/Ngoc-Con-quay-thu-10s-15fps.mp4','-vf','scale=135:240,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,240,135).astype(float); print(len(a),'khung')
# do dich doc cua nen (goc tren hai ben, tranh Nam): tim so diem anh dich khop nhat giua hai khung
for ten,x0,x1,y0,y1,i0,i1 in [('phut1',95,135,60,120,0,23),('phut8',95,135,60,120,24,61),('phut15',100,135,60,130,62,87)]:
    r=[]
    for i in range(i0,i1):
        p=a[i][y0:y1,x0:x1]; e=[np.abs(a[i+1][y0+d:y1+d,x0:x1]-p).mean() for d in range(-14,15)]; r.append(int(np.argmin(e))-14)
    print(ten,'dich doc moi khung:',r)
d=np.abs(np.diff(a,axis=0)).mean((1,2)); print('lon nhat ngoai cho cat canh:',sorted([(round(v),i+1) for i,v in enumerate(d) if i+1 not in (24,62,89,107)])[-6:])
