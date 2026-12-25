// node scripts/doc-giong.mjs [vai ...] → giong/tho/<vai>.wav. Mỗi vai một lượt gọi. Khóa đọc từ .env, không in ra.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), tepKhoa = [path.join(proj, '.env'), path.join(proj, '..', '..', '.env')].find((f) => fs.existsSync(f));
const khoa = fs.readFileSync(tepKhoa, 'utf8').replace(/^\uFEFF/, '').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\s#]+)/m)?.[1]; if (!khoa) throw new Error('.env chưa có GEMINI_API_KEY');
const NGHI = 'Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng.';
const NAM = `Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tốt bụng, diễn hài rất lố, nói nhanh, cảm xúc mạnh. ${NGHI} Dòng một: hét lên kinh hãi. Dòng hai: anh hùng, dõng dạc can ngăn. Dòng ba: dỗ dành âu yếm, thì thầm. Dòng bốn: hét đau điếng, kéo dài. Dòng năm: mếu máo hoảng hốt. Dòng sáu: ngỡ ngàng rồi reo lên vui sướng. Dòng bảy: đang nhai, bất ngờ thích thú. Dòng tám: gằn giọng hăng hái, vừa đập vừa nói.`;
const LOI_NAM = ['Ối! Đập cả đàn nhím kìa!', 'Dừng tay! Nó có tội gì đâu!', 'Đừng sợ, có anh đây…', 'Á á á!', 'Nó không thở nữa!', 'Trời ơi, nó đẻ! Đẻ ba!', 'Ơ… bùi thế!', 'Con này cứng đầu quá!'];
const BA = `Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, tỉnh bơ, hóm hỉnh, không kịch tính. ${NGHI} Dòng một: giục chồng, to, khoẻ, dứt khoát. Dòng hai: tỉnh queo, thản nhiên. Dòng ba: buồn cười mà nhịn, gọi với.`, LOI_BA = ['Mạnh vào ông!', 'Nó có thở bao giờ đâu.', 'Hạt dẻ đấy cháu ơi!'];
const ONG = `Giọng ông cụ miền Bắc Việt Nam bảy mươi tám tuổi, khàn, trầm, già, hiền và hóm. ${NGHI} Dòng một: vừa đập vừa càu nhàu, thở hổn hển. Dòng hai: tự hào khoe của nhà. Dòng ba: đắc ý, như đọc câu tục ngữ.`, LOI_ONG = ['Con này cứng đầu quá!', 'Dẻ Trùng Khánh đấy.', 'Của ngon mới lắm gai!'];
const KHACH = 'Giọng nữ thanh niên miền Bắc Việt Nam, du khách trẻ, hét lên kinh hãi khi nhìn thấy cảnh lạ, diễn hài rất lố, nói nhanh.', LOI_K = ['Ối! Đập cả đàn nhím kìa!'];
export const VAI = {
  nam1: { giong: 'Puck', kieu: NAM, loi: LOI_NAM }, nam2: { giong: 'Puck', kieu: NAM, loi: LOI_NAM }, ba1: { giong: 'Achernar', kieu: BA, loi: LOI_BA }, ba2: { giong: 'Achernar', kieu: BA, loi: LOI_BA },
  ong1: { giong: 'Algenib', kieu: ONG, loi: LOI_ONG }, ong2: { giong: 'Charon', kieu: ONG, loi: LOI_ONG }, khach1: { giong: 'Leda', kieu: KHACH, loi: LOI_K }, khach2: { giong: 'Laomedeia', kieu: KHACH, loi: LOI_K },
};
// Thu thêm: ông cụ già hơn, tiếng hét dài hơn, "đấy" rõ dấu sắc
const ONG2 = `Giọng một ông lão tám mươi lăm tuổi người miền Bắc Việt Nam, móm mém, khàn đặc, run run, hụt hơi, hiền và hóm. Nghe phải ra ngay là cụ già. ${NGHI} Dòng một: vừa đập vừa càu nhàu bực bội. Dòng hai: tự hào khoe. Dòng ba: đắc ý, như đọc câu tục ngữ.`;
for (const [k, g] of [['ong3', 'Enceladus'], ['ong4', 'Algenib'], ['ong5', 'Iapetus'], ['ong6', 'Sadaltager']]) VAI[k] = { giong: g, kieu: ONG2, loi: LOI_ONG };
const HET = 'Giọng nam thanh niên, bị gai đâm vào tay, hét đau điếng rất to, rất lố kiểu phim hoạt hình hài. Dòng một: một tiếng hét dài liên tục hơn một giây. Dòng hai: hét ba tiếng liên tiếp, tiếng sau cao hơn tiếng trước. Dòng ba: xuýt xoa, thổi tay.';
for (const k of ['nam3', 'nam4']) VAI[k] = { giong: 'Puck', kieu: HET, loi: ['Áaaaaaaa!', 'Á! Á! Á!', 'Ui da, ui da, đau quá!'] };
VAI.ba3 = { giong: 'Achernar', kieu: BA + ' Chữ "đấy" đọc rõ dấu sắc, lên giọng.', loi: LOI_BA };
// Thu lại riêng câu "Hạt dẻ đấy": bốn cách nhắc, cùng giọng bà
const BA_MOT = 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, tỉnh bơ, hóm hỉnh, buồn cười mà nhịn. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba4 = { giong: 'Achernar', kieu: BA_MOT + ' Chữ thứ ba là "đấy", thanh sắc, giọng vút lên cao.', loi: ['Hạt dẻ đấy, cháu ơi!', 'Hạt dẻ đấy, cháu ơi!', 'Hạt dẻ đấy… cháu ơi!'] };
VAI.ba5 = { giong: 'Achernar', kieu: BA_MOT, loi: ['Hạt dẻ đấy!', 'Cháu ơi!', 'Hạt dẻ đấy, cháu ơi là cháu ơi!'] };
VAI.ba6 = { giong: 'Achernar', kieu: BA_MOT + ' Giảng giải như cô giáo, nhấn mạnh chữ "đấy".', loi: ['Hạt dẻ đấy, cháu ơi!', 'Hạt dẻ đấy, cháu ơi!'] };
// V2: bà nói "À rốiii, hạt dẻ đấy" (từ địa phương người dùng đưa; có thu cả cách đọc "À lốiii" để chọn)
const BA_VO = 'Giọng bà cụ người Tày ở Cao Bằng, bảy mươi lăm tuổi, hóm hỉnh, hiền. Bà vừa vỡ lẽ ra chuyện, buồn cười mà nhịn. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
for (const [k, chu] of [['r', 'rối'], ['l', 'lối']]) {
  VAI[`ba_${k}1`] = { giong: 'Achernar', kieu: `${BA_VO} Chữ "À" thấp giọng, ngắn. Chữ "${chu}" thanh sắc, kéo thật dài hơn một giây, ngân vút lên cao như reo. Rồi nói nhanh, tỉnh bơ: "hạt dẻ đấy", chữ "đấy" thanh sắc, lên giọng.`, loi: [`À ${chu}iiiii, hạt dẻ đấy!`, `À ${chu}iiiii… hạt dẻ đấy!`, `À… ${chu}iiiii, hạt dẻ đấy!`] };
  VAI[`ba_${k}2`] = { giong: 'Achernar', kieu: `${BA_VO} Kéo dài chữ "${chu}" rất lố, kiểu hài.`, loi: [`À ${chu}!`, `À ${chu}iiiiiii!`, `À ${chu}iiii, hạt dẻ đấy!`, 'Hạt dẻ đấy!'] };
}
// Thu thêm để chọn: "r" rung nhẹ kiểu người vùng cao, chữ ngân dài hơn, và riêng "hạt dẻ đấy" cho rõ dấu sắc
const BA_CAO = 'Giọng bà cụ người Tày Cao Bằng bảy mươi lăm tuổi, nói tiếng Kinh hơi lơ lớ giọng miền núi, hiền, hóm hỉnh, vừa vỡ lẽ ra chuyện. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_r3 = { giong: 'Achernar', kieu: `${BA_CAO} Chữ "À" trầm, ngắn. Chữ "rối" phụ âm r rung đầu lưỡi thật rõ, thanh sắc, ngân dài hai giây, giọng leo dần lên cao như bắc thang.`, loi: ['À rrrốiiiiiii!', 'À rốiiiiiiiii!', 'À rốiiiiii, hạt dẻ đấy!'] };
VAI.ba_r4 = { giong: 'Achernar', kieu: `${BA_CAO} Kéo dài chữ "rối" thật lố, reo lên như vừa nhớ ra điều gì, rồi hạ giọng nói tỉnh queo "hạt dẻ đấy".`, loi: ['À rốiiiiiiii… hạt dẻ đấy!', 'À rốiiiiiiii… hạt dẻ đấy!', 'À rốiiiiiiii… hạt dẻ đấy!'] };
VAI.ba_d1 = { giong: 'Achernar', kieu: 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, tỉnh bơ, hóm hỉnh. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng. Chữ cuối là "đấy" (thanh sắc, cao và gọn), không phải "đây".', loi: ['Hạt dẻ đấy!', 'Hạt dẻ đấy.', 'Hạt dẻ đấy mà!', 'Hạt dẻ đấy!'] };
// Câu chốt của V2: "À lôiii, hạt dẻ đấy". "À lôi" là tiếng Tày, nghĩa như "trời ơi", "u là trời"
const BA_LOI = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, hiền, hóm hỉnh, tỉnh bơ. "À lôi" là câu cảm thán tiếng Tày, nghĩa như "trời ơi", "u là trời", bà thốt lên khi thấy chuyện ngớ ngẩn đáng yêu, vừa ngạc nhiên vừa buồn cười. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng. Chữ "À" thanh huyền, trầm và ngắn. Chữ "lôi" thanh ngang (không phải "lối", không phải "lồi").';
VAI.ba_a1 = { giong: 'Achernar', kieu: `${BA_LOI} Chữ "lôi" ngân dài hơn một giây. Sau đó nói nhanh, tỉnh queo "hạt dẻ đấy", chữ "đấy" thanh sắc, cao, gọn.`, loi: ['À lôiiiii, hạt dẻ đấy!', 'À lôiiiii… hạt dẻ đấy!', 'À lôiiiii! Hạt dẻ đấy!'] };
VAI.ba_a2 = { giong: 'Achernar', kieu: `${BA_LOI} Ngân chữ "lôi" thật lố kiểu phim hài, luyến lên cao rồi thả xuống.`, loi: ['À lôiiiiiii!', 'À… lôiiiiii!', 'À lôiiiii!', 'Hạt dẻ đấy!'] };
VAI.ba_a3 = { giong: 'Achernar', kieu: `${BA_LOI} Bà nhịn cười, giọng rung rung. Chữ "lôi" ngân dài, giữ đều một cao độ.`, loi: ['À lôi ôi ôi, hạt dẻ đấy!', 'À lôiiii, hạt dẻ đấy!', 'À lôiiiiii… hạt dẻ đấy cháu!'] };
// Ngân dài và cao hơn, để chữ "lôi" ra chất "u là trời"
VAI.ba_a4 = { giong: 'Achernar', kieu: `${BA_LOI} Chữ "lôi" cao giọng, ngân dài gần hai giây trên một cao độ rồi mới thả, như kêu "trời ơi là trời". Rồi nghỉ một nhịp ngắn, nói tỉnh queo "hạt dẻ đấy", chữ "đấy" thanh sắc, gọn.`, loi: ['À lôiiiiiiiii! Hạt dẻ đấy!', 'À lôiiiiiiiii… Hạt dẻ đấy!', 'À lôôôiiiiii! Hạt dẻ đấy!'] };
VAI.ba_a5 = { giong: 'Achernar', kieu: `${BA_LOI} Vừa lắc đầu vừa cười, chữ "lôi" ngân thật dài, trìu mến như thương đứa cháu ngố. Rồi nói tỉnh queo "hạt dẻ đấy", chữ "đấy" thanh sắc.`, loi: ['À lôiiiiiii, hạt dẻ đấy!', 'À lôôiiiiiii, hạt dẻ đấy!', 'À lôiiiiiii, hạt dẻ đấy!'] };
// "À lối" theo mẫu người dùng gửi: "à" thấp, ngắn; "lối" vút cao gần gấp rưỡi rồi ngân đều một cao độ
const BA_MAU = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, hiền, hóm hỉnh. "À lối" là câu cảm thán của người vùng cao, nghĩa như "ối trời đất ơi". Cách nói: chữ "À" rất ngắn, giọng thấp, chỉ để lấy đà; chữ "lối" thanh sắc, vút ngay lên thật cao, cao hơn hẳn chữ "À", rồi ngân dài hơn một giây, giữ nguyên cao độ, to và vang, cuối cùng ngắt gọn, không hạ giọng. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_c1 = { giong: 'Achernar', kieu: BA_MAU, loi: ['À lốiiiiiiii!', 'À lốiiiiiiii!', 'À lốiiiiiiii!'] };
VAI.ba_c2 = { giong: 'Achernar', kieu: `${BA_MAU} Bà vừa kêu vừa buồn cười trước đứa cháu ngố.`, loi: ['À lốiiiii, hạt dẻ đấy!', 'À lốiiiii! Hạt dẻ đấy!', 'À lốiiiiiii! Hạt dẻ đấy!'] };
VAI.ba_c3 = { giong: 'Achernar', kieu: `${BA_MAU} Kêu to như gọi từ nhà sàn này sang nhà sàn kia.`, loi: ['À lối!', 'À lốiiii!', 'À lốôôôiiii!'] };
VAI.ba_c4 = { giong: 'Achernar', kieu: 'Bà cụ vùng cao than trời, buồn cười: "à" thấp và ngắn, "lối" bật lên cao vút và ngân thật dài, đều. Mỗi dòng là một lần nói, nghỉ im lặng hai giây giữa các dòng.', loi: ['À LỐIIIIII!', 'À, LỐIIIIII!', 'À lố-ối-iiiii!'] };
// Kiểu gọi từ nhà sàn cho đoạn ngân đều nhất; thu thêm cho chữ "à" thấp hẳn xuống
const GOI = `${BA_MAU} Kêu to như gọi từ nhà sàn này sang nhà sàn kia. Chữ "À" hạ thật trầm, rồi "lối" nhảy vọt lên, ngân đều như tiếng tù và.`;
VAI.ba_e1 = { giong: 'Achernar', kieu: GOI, loi: ['À lốôôôiiii!', 'À lốôôôiiiiii!', 'À lốôôôiiii!'] };
VAI.ba_e2 = { giong: 'Achernar', kieu: GOI, loi: ['À… lốôôôiiii!', 'Àa lốôôôôiiiii!', 'À lốôôiiii! Hạt dẻ đấy!'] };
VAI.ba_e3 = { giong: 'Achernar', kieu: `${GOI} Giọng bà cụ khàn khàn, vui.`, loi: ['À lốôôôiiii!', 'À lốôôôôiiii!', 'À lốôôôiiii, hạt dẻ đấy!'] };
VAI.ba_e4 = { giong: 'Achernar', kieu: `${BA_MAU} Kêu to như gọi từ nhà sàn này sang nhà sàn kia.`, loi: ['À lốôôôiiii!', 'À lốôôôiiii! Hạt dẻ đấy!', 'À lốôôôôiiiii!'] };
// Cùng cách nhắc với ba_c3 (bản giống mẫu nhất), chỉ kéo chữ i: kéo chữ ô thì méo vần
const NHA_SAN = `${BA_MAU} Kêu to như gọi từ nhà sàn này sang nhà sàn kia.`;
for (const [k, them] of [['1', ''], ['2', ' Chữ "À" thật trầm và cực ngắn.'], ['3', ' Buồn cười, trêu đứa cháu ngố.'], ['4', ' Chữ "lối" ngân đúng một giây rưỡi, đều tăm tắp.']]) VAI[`ba_g${k}`] = { giong: 'Achernar', kieu: NHA_SAN + them, loi: ['À lối!', 'À lốiiii!', 'À lốiiiii!', 'À lốiiii!'] };
// Người dùng nghe bản đầu: "bị đẩy cao quá và dài". Thu lại gọn, đúng tầm giọng nói thường của bà
const BA_VUA = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền, hóm hỉnh, nói chuyện bình thường ngay cạnh người nghe, không hét, không lên giọng cao. "À lối" là câu cảm thán của người vùng cao, nghĩa như "ối trời ơi". Chữ "À" trầm và ngắn; chữ "lối" thanh sắc, chỉ nhích lên cao hơn chữ "À" vừa phải, ngân nhẹ chừng nửa giây rồi dứt. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_h1 = { giong: 'Achernar', kieu: BA_VUA, loi: ['À lối, hạt dẻ đấy!', 'À lối, hạt dẻ đấy!', 'À lối… hạt dẻ đấy!'] };
VAI.ba_h2 = { giong: 'Achernar', kieu: `${BA_VUA} Bà buồn cười vì đứa cháu ngố.`, loi: ['À lốii, hạt dẻ đấy!', 'À lối! Hạt dẻ đấy!', 'À lốii… hạt dẻ đấy!'] };
VAI.ba_h3 = { giong: 'Achernar', kieu: BA_VUA, loi: ['À lối!', 'À lốii!', 'À lối.', 'À lốii.'] };
VAI.ba_h4 = { giong: 'Achernar', kieu: `${BA_VUA} Giọng khàn khàn, thong thả.`, loi: ['À lối, hạt dẻ đấy.', 'À lốii, hạt dẻ đấy.', 'À lối, hạt dẻ đấy.'] };
// Người dùng chốt: "vẫn là à lôi, cả chữ lôi kéo dài là đc", chữ i không được tách ra
const BA_NGANG = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền, hóm hỉnh, nói chuyện bình thường ngay cạnh người nghe, không hét, không lên giọng. "À lôi" là câu cảm thán của người vùng cao, buột miệng như "ối trời ơi". Chữ "À" trầm và ngắn; chữ "lôi" thanh ngang, một tiếng liền một hơi, cả chữ kéo hơi dài ra, giữ đều một mức giọng, không tách riêng âm i. Rồi nói tỉnh queo "hạt dẻ đấy". Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_i1 = { giong: 'Achernar', kieu: BA_NGANG, loi: ['À lôi, hạt dẻ đấy!', 'À lôi… hạt dẻ đấy!', 'À lôi! Hạt dẻ đấy!'] };
VAI.ba_i2 = { giong: 'Achernar', kieu: `${BA_NGANG} Bà buồn cười vì đứa cháu ngố.`, loi: ['À lôi, hạt dẻ đấy!', 'À lôi, hạt dẻ đấy!', 'À lôi… hạt dẻ đấy!'] };
// Người dùng chốt lần nữa: "thêm chữ nỏ vào kiểu à lối nỏ". Nói liền một hơi, gọn như "my god", không vút cao, không ngân
const BA_NO = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền, hóm hỉnh, nói chuyện bình thường ngay cạnh người nghe, không hét, không lên giọng cao. "À lối nỏ" là câu cảm thán của người vùng cao, buột miệng như "ối trời ơi": ba tiếng nói liền một hơi, tự nhiên, không ngân dài. Chữ "À" trầm, ngắn; chữ "lối" thanh sắc, nhích lên vừa phải; chữ "nỏ" thanh hỏi, hạ giọng xuống, hơi kéo ra một chút như trách yêu. Rồi nói tỉnh queo "hạt dẻ đấy". Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_k1 = { giong: 'Achernar', kieu: BA_NO, loi: ['À lối nỏ, hạt dẻ đấy!', 'À lối nỏ! Hạt dẻ đấy!', 'À lối nỏ… hạt dẻ đấy!'] };
VAI.ba_k2 = { giong: 'Achernar', kieu: `${BA_NO} Bà buồn cười vì đứa cháu ngố.`, loi: ['À lối nỏ, hạt dẻ đấy!', 'À lối nỏ, hạt dẻ đấy!', 'À lối nỏ… hạt dẻ đấy!'] };
VAI.ba_k3 = { giong: 'Achernar', kieu: BA_NO.replace('chữ "lối" thanh sắc, nhích lên vừa phải', 'chữ "lôi" thanh ngang, đều giọng').replace('"À lối nỏ"', '"À lôi nỏ"'), loi: ['À lôi nỏ, hạt dẻ đấy!', 'À lôi nỏ! Hạt dẻ đấy!', 'À lôi nỏ… hạt dẻ đấy!'] };
// Người dùng: "nhấn mạnh vào lối, không phải nỏ hay là à"
const BA_NHAN = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền, hóm hỉnh, nói ngay cạnh người nghe, không hét. "À LỐI nỏ" là câu cảm thán của người vùng cao, buột miệng như "ối trời ơi", ba tiếng liền một hơi. Trọng âm rơi vào chữ "LỐI": chữ này nói to nhất, chắc nhất, rõ thanh sắc, dài hơn hai chữ kia. Chữ "à" chỉ lướt thật nhẹ, thật ngắn để lấy đà. Chữ "nỏ" nói nhỏ, ngắn, thả giọng xuống, không nhấn. Sau đó nói tỉnh queo "hạt dẻ đấy". Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.ba_m1 = { giong: 'Achernar', kieu: BA_NHAN, loi: ['À LỐI nỏ, hạt dẻ đấy!', 'À LỐI nỏ! Hạt dẻ đấy!', 'À LỐI nỏ… hạt dẻ đấy!'] };
VAI.ba_m2 = { giong: 'Achernar', kieu: `${BA_NHAN} Bà buồn cười vì đứa cháu ngố.`, loi: ['À LỐI nỏ, hạt dẻ đấy!', 'À LỐI nỏ, hạt dẻ đấy!', 'À LỐI nỏ, hạt dẻ đấy!'] };
// V3: hai câu mới. Bà nói khẽ "À lối nỏ…" lúc lắc đầu (giây 19–21); Nam lắc đầu bắt chước bà ở khung cuối
const NHAN_LOI = '"À LỐI nỏ" là câu cảm thán của người vùng cao, buột miệng như "ối trời ơi", ba tiếng liền một hơi, gọn. Trọng âm rơi vào chữ "LỐI": chữ này rõ nhất, chắc nhất, đúng thanh sắc nhưng chỉ nhích lên vừa phải, không vút cao, không ngân dài, đọc liền một tiếng. Chữ "à" chỉ lướt thật nhẹ, thật ngắn để lấy đà. Chữ "nỏ" nói nhỏ, ngắn, thả giọng xuống. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.';
const BA_KHE = `Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền. Bà nhìn đứa cháu ngố, lắc đầu ngán ngẩm, nói khẽ một mình, giọng nhỏ và mệt như sắp thở dài. ${NHAN_LOI}`, L_KHE = ['À LỐI nỏ…', 'À LỐI nỏ.', 'À lối nỏ…', 'À LỐI nỏ…'];
VAI.ba_p1 = { giong: 'Achernar', kieu: BA_KHE, loi: L_KHE };
VAI.ba_p2 = { giong: 'Achernar', kieu: `${BA_KHE} Bà lẩm bẩm với ông đứng cạnh, vừa ngán vừa thương.`, loi: L_KHE };
VAI.ba_p3 = { giong: 'Achernar', kieu: `${BA_KHE} Tỉnh bơ, chán hẳn, không buồn giải thích.`, loi: L_KHE };
const NAM_NGAN = `Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngố ngố, giờ ra vẻ từng trải. Anh nhìn người khác ngố y như mình lúc trước, lắc đầu ngán ngẩm, bắt chước đúng câu cửa miệng của bà cụ. Nói giọng bình thường, rõ tiếng, không hét. ${NHAN_LOI}`, L_NAM = ['À LỐI nỏ!', 'À LỐI nỏ.', 'À lối nỏ!', 'À LỐI nỏ!'];
VAI.nam_p1 = { giong: 'Puck', kieu: NAM_NGAN, loi: L_NAM };
VAI.nam_p2 = { giong: 'Puck', kieu: `${NAM_NGAN} Tỉnh bơ, mặt lạnh, giọng trầm xuống.`, loi: L_NAM };
VAI.nam_p3 = { giong: 'Puck', kieu: `${NAM_NGAN} Vừa ngán vừa buồn cười, như dân ở đây lâu năm.`, loi: L_NAM };
// Người dùng đổi: "câu 1 chỉ là À lôi thôi" → câu khẽ giây 19–21 chỉ còn hai tiếng, "lôi" thanh ngang
const BA_THO = 'Giọng bà cụ người Tày bảy mươi lăm tuổi, trầm, ấm, hiền. Bà nhìn đứa cháu ngố, lắc đầu ngán ngẩm, nói khẽ một mình, giọng nhỏ và mệt như sắp thở dài. "À lôi" là câu cảm thán của người vùng cao, nghĩa như "trời ơi": hai tiếng liền một hơi, gọn. Chữ "À" chỉ lướt thật nhẹ, thật ngắn để lấy đà. Chữ "lôi" thanh ngang, không dấu sắc, không dấu huyền: rõ hơn, chắc hơn chữ "À", giữ đều một mức giọng rồi buông, đọc liền một tiếng, không tách riêng âm i, không ngân dài, không lên giọng cao. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.', L_THO = ['À lôi…', 'À lôi.', 'À lôi…', 'À lôi…'];
VAI.ba_q1 = { giong: 'Achernar', kieu: BA_THO, loi: L_THO };
VAI.ba_q2 = { giong: 'Achernar', kieu: `${BA_THO} Bà lẩm bẩm với ông đứng cạnh, vừa ngán vừa thương.`, loi: L_THO };
VAI.ba_q3 = { giong: 'Achernar', kieu: `${BA_THO} Tỉnh bơ, chán hẳn, không buồn giải thích.`, loi: L_THO };
// nam_p* nghe trầm hơn giọng Nam trong phim: thu lại bằng đúng lời tả giọng cũ, đọc kèm hai câu cũ của phim để giữ một giọng
const NAM_PHIM = `Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tốt bụng, diễn hài rất lố, giọng sáng, nói nhanh. Các dòng "À LỐI nỏ": anh thấy một người khách khác ngố y như mình lúc trước, lắc đầu, bắt chước câu cửa miệng của bà cụ. ${NHAN_LOI}`, L_PHIM = ['Ơ… bùi thế!', 'Con này cứng đầu quá!', 'À LỐI nỏ!', 'À LỐI nỏ!', 'À lối nỏ!', 'À LỐI nỏ!'];
VAI.nam_q1 = { giong: 'Puck', kieu: `${NAM_PHIM} Giọng ngán ngẩm nhưng vẫn sáng.`, loi: L_PHIM };
VAI.nam_q2 = { giong: 'Puck', kieu: `${NAM_PHIM} Ra vẻ người từng trải, tỉnh bơ.`, loi: L_PHIM };
VAI.nam_q3 = { giong: 'Puck', kieu: `${NAM_PHIM} Vừa nói vừa buồn cười.`, loi: L_PHIM };
// nam_q* bẻ cao độ thì nghe như máy: thu lại cho tự nhiên đã đúng tầm giọng cao, sáng của Nam trong phim, sau chỉ cắt mép và chỉnh độ to
const NAM_GOC = `Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tốt bụng, diễn hài rất lố, nói nhanh, cảm xúc mạnh, giọng cao và sáng ở mọi dòng. Hai dòng đầu: reo thích thú, rồi hăng hái. Các dòng "À lối nỏ": anh thấy người khác ngố y như mình lúc trước nên lắc đầu, thốt lên kiểu "trời ơi là trời". ${NHAN_LOI}`, L_GOC = ['Ơ… bùi thế!', 'Con này cứng đầu quá!', 'À lối nỏ!', 'À LỐI nỏ!', 'À lối nỏ!', 'À LỐI nỏ!'];
VAI.nam_r1 = { giong: 'Puck', kieu: `${NAM_GOC} Thốt lên ngán ngẩm, giọng vẫn cao.`, loi: L_GOC };
VAI.nam_r2 = { giong: 'Puck', kieu: `${NAM_GOC} Tặc lưỡi, nói gọn lỏn, tỉnh bơ, giọng vẫn cao.`, loi: L_GOC };
VAI.nam_r3 = { giong: 'Puck', kieu: `${NAM_GOC} Vừa nói vừa buồn cười, giọng vẫn cao.`, loi: L_GOC };
VAI.nam_r4 = { giong: 'Puck', kieu: `${NAM_GOC} Bắt chước giọng bà cụ, trêu, giọng vẫn cao.`, loi: L_GOC };
// V4: ông nói "Con này cứng đầu vớ!" ("vớ": tiếng Cao Bằng, đứng cuối câu, gần như "quá", "đấy"). Cùng giọng, cùng lời tả với bản ong6 đang dùng trong phim; dòng đầu là câu cũ để giữ đúng giọng và làm mốc so
const ONG_VO = `Giọng một ông lão tám mươi lăm tuổi người miền Bắc Việt Nam, móm mém, khàn đặc, run run, hụt hơi, hiền và hóm. Nghe phải ra ngay là cụ già. ${NGHI} Mọi dòng: vừa đập vừa càu nhàu bực bội, bực mà buồn cười. Nhấn mạnh hai chữ "cứng đầu". Chữ cuối "vớ" thanh sắc, vần "ơ" (như trong "vớ được của"), nói gọn, dính liền ngay sau chữ "đầu", không ngân, không vút lên.`, L_VO = ['Con này cứng đầu quá!', 'Con này cứng đầu vớ!', 'Con này cứng đầu vớ!', 'Con này cứng đầu vớ!', 'Con này cứng đầu vớ!'];
VAI.ong_v1 = { giong: 'Sadaltager', kieu: ONG_VO, loi: L_VO };
VAI.ong_v2 = { giong: 'Sadaltager', kieu: `${ONG_VO} Vừa than vừa phì cười.`, loi: L_VO };
VAI.ong_v3 = { giong: 'Sadaltager', kieu: `${ONG_VO} Thở hổn hển vì đập mãi không vỡ, than như nói với chính quả ấy.`, loi: L_VO };
VAI.ong_v4 = { giong: 'Sadaltager', kieu: `${ONG_VO} Nói nhanh, gọn, lầm bầm trong miệng.`, loi: L_VO };
// Lượt hai: w1, w2 dùng y nguyên lời tả của ong6 (bản trong phim), chỉ đổi câu đầu; w3 viết hoa hai chữ cần nhấn; w4 trầm, lầu bầu hơn
const L_PHIM_ONG = ['Con này cứng đầu vớ!', ...LOI_ONG.slice(1)], L_HOA = [L_VO[0], ...Array(4).fill('Con này CỨNG ĐẦU vớ!')];
VAI.ong_w1 = { giong: 'Sadaltager', kieu: ONG2, loi: L_PHIM_ONG };
VAI.ong_w2 = { giong: 'Sadaltager', kieu: ONG2, loi: L_PHIM_ONG };
VAI.ong_w3 = { giong: 'Sadaltager', kieu: `${ONG_VO} Vừa than vừa phì cười.`, loi: L_HOA };
VAI.ong_w4 = { giong: 'Sadaltager', kieu: `${ONG_VO} Giọng trầm, khàn, lầu bầu, như mắng yêu đứa cháu bướng.`, loi: L_VO };
// Lượt ba: chữ "vớ" phải dính liền chữ "đầu" và rõ âm v, không lẫn "bớ"
const LIEN = ' Hai chữ "đầu vớ" nói liền một hơi như một từ, không ngắt ở giữa. Phụ âm đầu của "vớ" là v, răng chạm môi, rõ.', L_LIEN = [L_VO[0], ...Array(4).fill('Con này cứng đầu-vớ!')];
VAI.ong_x1 = { giong: 'Sadaltager', kieu: `${ONG_VO} Vừa than vừa phì cười.${LIEN}`, loi: L_LIEN };
VAI.ong_x2 = { giong: 'Sadaltager', kieu: `${ONG_VO} Giọng trầm, khàn, lầu bầu, như mắng yêu đứa cháu bướng.${LIEN}`, loi: L_LIEN };
VAI.ong_x3 = { giong: 'Sadaltager', kieu: `${ONG_VO} Vừa than vừa phì cười.${LIEN}`, loi: L_VO };
// V4: người dùng muốn đổi giọng bà. Cùng một lời tả (già, trầm, khàn, lầu bầu, hợp với giọng ông bản B), thử năm giọng nền, đọc đủ ba chỗ bà nói trong phim
const BA_MOI = `Giọng một bà cụ tám mươi tuổi người Tày ở Cao Bằng: già, trầm, khàn, móm mém, lầu bầu, nói gọn, hóm hỉnh mà tỉnh bơ. Nghe phải ra ngay là bà cụ già ở quê, không phải giọng phụ nữ trẻ. ${NGHI} Dòng một và hai: giục chồng đập mạnh tay, to, khoẻ, dứt khoát. Dòng ba và bốn: "À lôi", chữ "lôi" thanh ngang, nói khẽ, ngán ngẩm, gọn, không ngân. Dòng năm và sáu: "À lối nỏ", nhấn mạnh chữ "lối" (thanh sắc, vần "ôi" liền một hơi), chữ "à" và "nỏ" lướt nhẹ, không vút cao, không ngân dài, buột miệng gọn như "my god". Dòng bảy và tám: tỉnh queo, gọn, chữ "đấy" thanh sắc.`, L_BA_MOI = ['Mạnh vào ông!', 'Mạnh vào ông!', 'À lôi…', 'À lôi…', 'À LỐI nỏ!', 'À LỐI nỏ!', 'Hạt dẻ đấy!', 'Hạt dẻ đấy!'];
for (const [k, g] of [['1', 'Gacrux'], ['2', 'Sulafat'], ['3', 'Vindemiatrix'], ['4', 'Kore'], ['5', 'Achernar']]) VAI[`ba_v${k}`] = { giong: g, kieu: BA_MOI, loi: L_BA_MOI };
// Lượt hai cho giọng bà mới: dùng lại lời nhắc đã cho ra bản "à lối nỏ" được duyệt, chỉ đổi người nói thành bà cụ già, trầm, khàn
const BA_GIA = `Giọng một bà cụ tám mươi tuổi người Tày ở Cao Bằng: già, trầm, khàn, hơi run, nói gọn, hóm hỉnh mà tỉnh bơ, nói ngay cạnh người nghe, không hét. ${NHAN_LOI} Chữ "lối" đọc đúng như trong "lối đi". "À lôi" (chữ "lôi" thanh ngang) nói khẽ, ngán ngẩm như sắp thở dài, hai tiếng liền một hơi, gọn. "Hạt dẻ đấy" nói tỉnh queo, chữ "đấy" rõ thanh sắc.`, L_GIA = ['À LỐI nỏ!', 'À LỐI nỏ!', 'À lối nỏ!', 'À lôi…', 'À lôi…', 'À lôi.', 'Hạt dẻ đấy!', 'Hạt dẻ đấy!'];
for (const [k, g] of [['1', 'Gacrux'], ['2', 'Sulafat'], ['3', 'Vindemiatrix'], ['5', 'Achernar']]) VAI[`ba_u${k}`] = { giong: g, kieu: BA_GIA, loi: L_GIA };
// Lượt ba cho giọng bà: tả "bà lão" theo đúng kiểu đã cho ra giọng ông trong phim (ONG2), vì lượt trước có giọng nghe như đàn ông, có giọng quá trẻ
const BA_LAO = `Giọng một bà lão tám mươi lăm tuổi người Tày ở Cao Bằng, móm mém, khàn, run run, hụt hơi, hiền và hóm. Nghe phải ra ngay là cụ bà già, không phải phụ nữ trẻ, không phải đàn ông. ${NHAN_LOI} Dòng một và hai: giục chồng đập mạnh tay, dứt khoát. Các dòng "À lôi" (chữ "lôi" thanh ngang): nói khẽ, ngán ngẩm như sắp thở dài. Các dòng "Hạt dẻ đấy": tỉnh queo, chữ "đấy" rõ thanh sắc.`, L_LAO = ['Mạnh vào ông!', 'Mạnh vào ông!', 'À lôi…', 'À lôi…', 'À LỐI nỏ!', 'À LỐI nỏ!', 'À lối nỏ!', 'Hạt dẻ đấy!', 'Hạt dẻ đấy!'];
for (const [k, g] of [['1', 'Gacrux'], ['2', 'Sulafat'], ['3', 'Vindemiatrix']]) VAI[`ba_t${k}`] = { giong: g, kieu: BA_LAO, loi: L_LAO };
for (const [k, g] of [['6', 'Despina'], ['7', 'Callirrhoe'], ['8', 'Erinome']]) VAI[`ba_t${k}`] = { giong: g, kieu: BA_LAO, loi: L_LAO }; // tìm giọng thứ ba cho bộ mẫu
// V4, đoạn kết: ông bà nhìn nhau rồi cười phá lên. Ông theo giọng bản B (Sadaltager, trầm, khàn, lầu bầu), bà theo giọng bản B (Gacrux, bà lão)
const CUOI_CHUNG = 'Mỗi dòng là MỘT tràng cười của người thật, cười từ trong bụng, không đọc chữ: bật ra to, dồn dập, rồi yếu dần và hụt hơi. Tiếng cười không đều nhau, có hơi thở xen vào. Nghỉ im lặng hẳn hai giây giữa các dòng.';
const ONG_CUOI = `Một ông lão tám mươi lăm tuổi người miền núi phía Bắc, giọng trầm, khàn đặc, móm mém. Ông đang uống trà, nhìn bà vợ ngồi cạnh rồi cả hai cười phá lên vì chuyện quá buồn cười. Cười khàn khàn, sảng khoái, rung cả râu. ${CUOI_CHUNG}`;
const BA_CUOI = `Một bà lão tám mươi lăm tuổi người Tày ở Cao Bằng, giọng trầm, khàn, móm mém, hiền và hóm. Bà đang uống trà, nhìn ông chồng ngồi cạnh rồi cả hai cười phá lên vì chuyện quá buồn cười. Cười khà khà, sảng khoái, vừa cười vừa vỗ đùi. ${CUOI_CHUNG}`;
VAI.ong_c1 = { giong: 'Sadaltager', kieu: ONG_CUOI, loi: ['Khà khà khà khà khà!', 'Hà hà hà hà hà hà!', 'Há há há há! Hề hề hề…', 'Khà khà khà! Hà hà hà…'] };
VAI.ong_c2 = { giong: 'Sadaltager', kieu: ONG_CUOI, loi: ['[laughing hard] Hahahaha!', '[laughs] Khà khà khà!', '[bursts out laughing] Há há há há há!', '[wheezing laugh] Hà hà hà…'] };
VAI.ba_c1x = { giong: 'Gacrux', kieu: BA_CUOI, loi: ['Khà khà khà khà khà!', 'Há há há há há há!', 'Khà khà khà! Ối giời ơi…', 'Hà hà hà! Khà khà khà…'] };
VAI.ba_c2x = { giong: 'Gacrux', kieu: BA_CUOI, loi: ['[laughing hard] Hahahaha!', '[laughs] Khà khà khà!', '[bursts out laughing] Há há há há há!', '[wheezing laugh] Hà hà hà…'] };
// Lượt hai: ông bị "đọc chữ" chứ không cười. Tả bằng tiếng Anh, và gài lời nói thật vào giữa để tiếng cười bật ra tự nhiên (lời sẽ cắt bỏ)
const CUOI_ANH = (ai) => `${ai} This is REAL, spontaneous, uncontrollable belly laughter between an old married couple drinking tea, not someone reading "ha ha": irregular rhythm, breathy, starts with a burst, gets wheezy, runs out of air at the end. Each line is one separate laugh, with two seconds of silence between lines.`;
const ONG_ANH = CUOI_ANH('An 85-year-old Vietnamese grandfather from the northern mountains, very deep, hoarse, raspy, gravelly old voice, few teeth left.'), BA_ANH = CUOI_ANH('An 85-year-old Vietnamese grandmother from the northern mountains, low, husky, warm old voice, few teeth left; she slaps her thigh while laughing.');
VAI.ong_c3 = { giong: 'Sadaltager', kieu: ONG_ANH, loi: ['Hahahahaha! Hahahaha… haha… ha…', 'Haaa hahahaha! Haha… hà…', 'Hehehehe… hahahahaha!'] };
VAI.ong_c4 = { giong: 'Sadaltager', kieu: ONG_ANH, loi: ['Ối giời ơi… hahahahaha! Hahaha…', 'Ôi buồn cười quá… hahahaha! Haha…', 'Trời ơi là trời… hahahahaha!'] };
VAI.ong_c5 = { giong: 'Sadaltager', kieu: `${ONG_CUOI} Cười khùng khục trong cổ, khàn như người hút thuốc lào lâu năm, cười đến sặc.`, loi: ['Khà khà khà… hahahaha!', 'Khục khục… khà khà khà khà!', 'Hahaha… khà khà… khụ khụ!'] };
VAI.ba_c3x = { giong: 'Gacrux', kieu: BA_ANH, loi: ['Khà khà khà khà khà! Khà khà…', 'Hahahahaha! Khà khà khà…', 'Khà khà khà khà… ối giời ơi…'] };
// Lượt ba cho ông: đúng lời dặn đã cho bà tiếng cười thật (ba_c1x), chỉ đổi người
const ONG_CUOI2 = `Một ông lão tám mươi lăm tuổi người Tày ở Cao Bằng, giọng trầm, khàn, móm mém, hiền và hóm. Ông đang uống trà, nhìn bà vợ ngồi cạnh rồi cả hai cười phá lên vì chuyện quá buồn cười. Cười khà khà, sảng khoái, rung cả râu. ${CUOI_CHUNG}`;
const LOI_CUOI = ['Khà khà khà khà khà!', 'Há há há há há há!', 'Khà khà khà! Ối giời ơi…', 'Hà hà hà! Khà khà khà…'];
VAI.ong_c6 = { giong: 'Sadaltager', kieu: ONG_CUOI2, loi: LOI_CUOI };
VAI.ong_c7 = { giong: 'Sadaltager', kieu: ONG_CUOI2, loi: LOI_CUOI };
VAI.ong_c8 = { giong: 'Sadaltager', kieu: ONG_CUOI2.replace('Cười khà khà', 'Cười khàn đặc, hụt hơi, khà khà'), loi: LOI_CUOI };
VAI.ong_c9 = { giong: 'Sadaltager', kieu: ONG_CUOI2, loi: ['[cười phá lên] Khà khà khà khà!', '[cười sặc sụa] Há há há há há!', '[cười khàn, hụt hơi] Khà khà khà…', '[cười phá lên] Hà hà hà! Khà khà…'] };
VAI.ba_c4x = { giong: 'Gacrux', kieu: BA_CUOI, loi: LOI_CUOI };
// V7: câu chốt hỏi khán giả. Giọng Nam như trong phim, chỉ đổi cách nói; không bẻ cao độ
const NAM_HOI = 'Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, vui tính, giọng cao và sáng. Cậu nhìn thẳng vào ống kính, chìa hạt dẻ ra hỏi người xem video. Nói nhanh gọn, tự nhiên như nói với bạn bè, không đọc quảng cáo. Chữ "chưa" cuối câu lên giọng hỏi, tinh nghịch. Mỗi dòng là một lần nói, nghỉ im lặng hẳn hai giây giữa các dòng.', L_HOI = ['Hạt dẻ Trùng Khánh, đặc sản Cao Bằng, bạn đã thử chưa?', 'Hạt dẻ Trùng Khánh, đặc sản Cao Bằng… bạn đã thử chưa?'];
VAI.nam_h1 = { giong: 'Puck', kieu: `${NAM_HOI} Hào hứng, khoe.`, loi: L_HOI };
VAI.nam_h2 = { giong: 'Puck', kieu: `${NAM_HOI} Thì thầm bí mật như mách nhau của ngon, rồi hỏi to ở cuối.`, loi: L_HOI };
VAI.nam_h3 = { giong: 'Puck', kieu: `${NAM_HOI} Vừa nhai vừa cười, trêu người xem chưa được ăn.`, loi: L_HOI };
const docMot = async (v) => {
  const { giong, kieu, loi } = VAI[v], ra = path.join(proj, 'giong', 'tho', `${v}.wav`); if (fs.existsSync(ra)) return console.log(v, 'đã có');
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'x-goog-api-key': khoa, 'content-type': 'application/json' }, signal: AbortSignal.timeout(110000),
    body: JSON.stringify({ model: 'gemini-3.8-flash-tts', input: [{ type: 'user_input', content: [{ type: 'text', text: loi.join('\n\n'), annotations: [{ type: 'speech_metadata', style: kieu }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: giong }] } }) });
  const chu = await r.text(); if (!r.ok) throw new Error(`${v}: Gemini ${r.status}: ${chu.split(khoa).join('***').slice(0, 500)}`);
  const a = (JSON.parse(chu).steps ?? []).flatMap((s) => s.content ?? []).find((c) => c.type === 'audio'); if (!a?.data) throw new Error(v + ': không có âm thanh');
  fs.writeFileSync(ra, Buffer.from(a.data, 'base64')); console.log(v, 'xong');
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const r of await Promise.allSettled((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VAI)).map(docMot))) if (r.status === 'rejected') console.log('LỖI', r.reason.message);
