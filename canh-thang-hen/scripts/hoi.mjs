// node scripts/hoi.mjs '<biểu thức chạy trong trang>' → in kết quả (dùng để dò lỗi)
import { moTrang } from './may-chup.mjs'; process.exit(await moTrang('phim.html', async (p) => console.log(JSON.stringify(await p.evaluate(process.argv[2])))) ? 1 : 0);
