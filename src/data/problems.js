export const PROBLEMS = [
  {
    id: 'base-py',
    code: 'VPL-01',
    title: 'Bài 1: Base.py (Xử lý chuỗi, đường dẫn, họ tên & ảnh NumPy)',
    difficulty: 'Trung bình',
    topic: 'Python Cơ bản & NumPy',
    supportedLanguages: ['python'],
    description: `Hoàn thiện 4 hàm trong file \`Base.py\` theo đúng mô tả, quy tắc, định dạng dữ liệu và các trường hợp kiểm tra \`INVALID\` được ghi trong docstring của từng hàm:
1. \`encrypt_with_key(password: str, key: List[int]) -> str\`
2. \`filter_file_by_folder(file_paths: List[Tuple[str, str]], folder_name: str) -> List[str]\`
3. \`group_names_by_lastname(names: List[str]) -> Dict[str, List[str]]\`
4. \`apply_blue_tint(image: np.ndarray, strength: float)\``,
    inputFormat: 'Mỗi test case gọi trực tiếp hàm tương ứng với tham số đầu vào (numtest = 7 cho mỗi test).',
    outputFormat: 'In kết quả trả về của từng sub-test trên một dòng (hoặc "INVALID" khi không hợp lệ).',
    constraints: [
      'encrypt_with_key: password hợp lệ chỉ chứa [a-zA-Z] hoặc khoảng trắng; sau khi xóa khoảng trắng, độ dài phải bằng len(key).',
      'filter_file_by_folder: đường dẫn dạng "<ổ đĩa>:\\\\...\\\\<tên file>.<đuôi>", thời gian dạng "dd/mm/yyyy hh/mm/ss" hợp lệ.',
      'group_names_by_lastname: chỉ chấp nhận chữ cái và khoảng trắng; chuẩn hóa khoảng trắng thừa.',
      'apply_blue_tint: image là np.ndarray 3 chiều shape (height, width, 3), 0 <= strength <= 1, giá trị pixel int trong [0, 255].'
    ],
    files: [
      {
        name: 'Base.py',
        language: 'python',
        isMain: true,
        starterCode: `from typing import List, Tuple, Dict
import numpy as np

def encrypt_with_key(password: str, key: List[int]) -> str:
    """
    Mô tả:
    Đầu vào là một chuỗi mật khẩu và một danh sách số nguyên key.
    Mật khẩu ban đầu hợp lệ chỉ chứa các ký tự [a-zA-Z] hoặc khoảng trắng
    Ta sẽ mã hóa mật khẩu bằng cách dịch từng ký tự theo key tương ứng.

    Quy tắc mã hóa:
    - Xét từng ký tự password[i].
    - Đưa toàn bộ về chữ thường, xóa khoảng trắng.
    - Dịch nó trong bảng chữ cái tiếng Anh thường 'a'..'z' theo key[i]:
        + key dương: dịch sang phải
        + key âm: dịch sang trái
    - Nếu vượt quá 'z' hoặc nhỏ hơn 'a' thì quay vòng.


    Nhiệm vụ:
    Trả về chuỗi đã được mã hóa.
    Các trường hợp không hợp lệ trả về INVALID:
    - Độ dài password và key không bằng nhau.
    - Trong chuỗi password có kí tự không hợp lệ

    Ví dụ:
    input:
        password = "A bc"
        đưa về = "abc"
        key = [-1, -1, 2]
    output:
        "zae"

    Giải thích ví dụ:
    - 'a' - 1 -> 'z'
    - 'b' - 1 -> 'a'
    - 'c' + 2 -> 'e'
        => "zae"
    """
    return ""

def filter_file_by_folder(file_paths: List[Tuple[str, str]], folder_name: str) -> List[str]:
    """
    Mô tả:
    Đầu vào là:
    - Danh sách các tuple (file_path, created_date)
        + file_path: đường dẫn đầy đủ tới file (ví dụ: "D:\\\\hus\\\\mat\\\\bai 1.doc")
        + created_date: thời gian tạo file dạng "dd/mm/yyyy hh/mm/ss" (ví dụ: "09/01/2026 09/00/00")
    - folder_name: tên folder cần lọc (ví dụ: "mat")

    Yêu cầu:
    1) Lọc ra các tên file thuộc đúng folder_name.
        - Ví dụ: "D:\\\\hus\\\\mat\\\\bai 1.doc" thuộc folder "mat". Lấy được "bai 1.doc"

    2) Chuẩn hóa tên file:
        - Mọi khoảng trắng ' ' trong tên file được thay bằng dấu gạch dưới '_'
        - Đổi đuôi tất cả thành".pdf"
          (ví dụ: "bai 1.doc" -> "bai_1_Hoang.pdf")

    3) Sắp xếp kết quả theo created_date tăng dần (thời gian tạo file từ cũ đến mới).

    Nhiệm vụ:
    Trả về danh sách tên file đã chuẩn hóa và đã được sắp xếp.

    Các trường hợp không hợp lệ trả về INVALID:
    - file_paths không phải là định dạng đường dẫn đến file, bắt đầu bởi tên ổ sau đó là dấu ":",
      các thư mục cách nhau bởi dấu "\\\\" và đuôi là tên file có đuôi là ".định dạng"
    - Thời gian phải thuộc các ngày trong năm và giờ trong ngày, ví dụ sai: "32/13/2027 25/61/61"

    Ví dụ:
    input:
        file_paths = [
            ("D:\\\\hus\\\\mat\\\\bai 1.doc", "01/01/2025 10/00/00"),
            ("D:\\\\hus\\\\ly\\\\hello world.doc", "01/01/2025 09/00/00"),
            ("D:\\\\hus\\\\mat\\\\final report.pdf", "02/01/2025 08/30/00")
        ]
        folder_name = "mat"

    output:
        ["bai_1.pdf", "final_report.pdf"]

    Giải thích:
    - Chỉ lấy các file trong folder "mat"
    - Chuẩn hóa khoảng trắng -> "_"
    - ".doc" -> ".pdf"
    - Sắp xếp theo thời gian:
        "01/01/2025 10/00/00" trước "02/01/2025 08/30/00"
    """
    pass

def group_names_by_lastname(names: List[str]) -> Dict[str, List[str]]:
    """
    Mô tả:
    Đầu vào là một danh sách các họ tên tiếng Việt (mỗi phần tử là một chuỗi).
    Mỗi họ tên gồm nhiều từ, cách nhau bởi khoảng trắng.
    Hãy gom nhóm các tên theo HỌ (từ đầu tiên của họ tên).

    Quy tắc:
    - Chuẩn hóa khoảng trắng: bỏ khoảng trắng thừa ở đầu/cuối và gộp nhiều khoảng trắng liên tiếp thành 1 khoảng trắng.
    - Họ của một người được xác định là từ đầu tiên sau khi chuẩn hóa.
      Ví dụ: "Nguyễn Văn A" => họ = "Nguyễn"

    Nhiệm vụ:
    Trả về một dictionary mà:
    - key: họ (str)
    - value: danh sách các họ tên thuộc họ đó (list[str])
      (giữ nguyên thứ tự xuất hiện trong input sau khi chuẩn hóa)

    Các trường hợp không hợp lệ trả về INVALID:
    - Tên có số, kí tự lạ (chỉ chấp nhận chữ cái và khoảng trắng)

    Ví dụ:
    input: ["Nguyễn Văn A", "Trần  Thị B", "Nguyễn  Thị C", "Lê Văn D"]
    output: {
        "Nguyễn": ["Nguyễn Văn A", "Nguyễn Thị C"],
        "Trần": ["Trần Thị B"],
        "Lê": ["Lê Văn D"]
    }
    """
    return {}

def apply_blue_tint(image: np.ndarray, strength: float):
    """
    Mô tả:
    Ảnh màu RGB là mảng NumPy 3 chiều có shape (height, width, 3),
    trong đó mỗi pixel gồm 3 kênh:
        - R (Red)   : image[..., 0]
        - G (Green) : image[..., 1]
        - B (Blue)  : image[..., 2]

    Mỗi giá trị pixel nằm trong khoảng 0 đến 255.

    Nhiệm vụ:
    Viết hàm apply_blue_tint để tạo hiệu ứng "phủ xanh dương" (blue tint) lên ảnh.

    Ý tưởng:
    - Tăng kênh xanh dương (B) lên một mức phụ thuộc vào strength.
    - Đồng thời giảm nhẹ 2 kênh đỏ (R) và xanh lá (G) để ảnh trông "lạnh" hơn.

    Công thức xử lý:
    Với mỗi pixel [R, G, B]:
        B mới = B cũ + strength * (255 - B cũ)
        R mới = R cũ * (1 - 0.5 * strength)
        G mới = G cũ * (1 - 0.5 * strength)

    Ví dụ:
    input:
        image = np.array([[[100, 100, 100]]]) (1 pixel)
        strength = 0.5
    output:
        [[[ 75,  75, 177]]]

    Lưu ý:
    - Kết quả làm tròn xuống (int) và đảm bảo nằm trong [0, 255].
    - Trả về INVALID nếu:
        + image không phải ndarray hoặc không đúng shape (..., 3)
        + strength < 0 hoặc strength > 1 (để tránh lỗi màu âm hoặc quá bão hòa)
    """
    return np.array([])
`
      }
    ],
    testCases: [
      {
        id: 'base-test-1',
        name: 'Test 1: test encrypt_with_key',
        inputText: `tewk
numtest = 7
[' hu GG', [27, 27, -21, -22]]
['Pg oM N J', [4, 27, -23, 46, -43, 46]]
[' AYKJUXX', [-12, -25, 18, 10, -33, 23, -3]]
['FWXLCpaN', [11, 9, -14, -20, -5, -17, 16, 13, 17]]
['f@hsg', [9, -8, -7, -7]]
[' CaRF ', [2, 4, -5, -9, -9]]
['RunzqwwZ', [-36, -43, -18, -43, 16, -30, 11, -14]]`,
        expectedOutput: `ivlk
thrgwd
ozctnuu
INVALID
INVALID
INVALID
hdvigshl`
      },
      {
        id: 'base-test-2',
        name: 'Test 2: test filter_file_by_folder',
        inputText: `tffbf
numtest = 7
([('D:\\\\hus\\\\dia\\\\TflFDPDMON.txt', '01/10/2020 03/18/52'), ('C:\\\\Data\\\\mat\\\\RKKln.pdf', '24/09/2025 02/46/21'), ('C:\\\\Data\\\\mat\\\\pyULEbLtw.doc', '01/01/2021 01/00/00'), ('C:\\\\Data\\\\mat\\\\zmUHyy.txt', '05/03/2023 12/00/00')], 'mat')
([('C:\\\\Data\\\\van\\\\wpobIFyB.txt', '07/05/2025 15/29/32'), ('C:\\\\Data\\\\sinh\\\\DWSqWFKP.pdf', '06/07/2025 15/04/41'), ('C:\\\\Data\\\\van\\\\tkThWexC.doc', '01/01/2021 08/00/00'), ('C:\\\\Data\\\\van\\\\XYbzKxW.txt', '02/01/2022 09/00/00'), ('C:\\\\Data\\\\van\\\\rFJdvkwcC.docx', '03/01/2023 10/00/00'), ('C:\\\\Data\\\\van\\\\XPWqvQ.pdf', '04/01/2024 11/00/00')], 'van')
([('D:\\\\hus\\\\su\\\\rzgQQR.docx', '01/02/2023 20/21/26'), ('E:\\\\Work\\\\dia\\\\YsiDEC.doc', '23/05/2024 18/46/13'), ('D:\\\\hus\\\\su\\\\SpqndvVPv.txt', '01/01/2022 10/00/00')], 'su')
([('E:\\\\Work\\\\ly\\\\c igbBFZq.txt', '05/06/2023 12/24/15'), ('E:\\\\Work\\\\sinh\\\\lgCJXKvnhb.pdf', '16/07/2022 10/08/00')], 'hoa')
([('E:\\\\Work\\\\dia\\\\fVCTKqcuCZ.docx', '04/02/2021 23/24/21'), ('C:\\\\Data\\\\hoa\\\\NJKVp.pdf', '05/07/2021 23/40/00')], 'dia')
([('E:\\\\Work\\\\hoa\\\\lrArWMTvjQ.docx', '12/06/2023 18/24/13'), ('E:\\\\Work\\\\ly\\\\NIgoSqSx.docx', '21/05/2021 10/09/30'), ('bad_path', '01/01/2022 00/00/00')], 'hoa')
([('E:\\\\Work\\\\dia\\\\KDfowjM.txt', '22/06/2022 11/20/38'), ('D:\\\\hus\\\\sinh\\\\zrnIhzt.txt', '12/05/2024 23/25/19'), ('D:\\\\hus\\\\dia\\\\bad.txt', '32/13/2027 25/61/61')], 'dia')`,
        expectedOutput: `['pyULEbLtw.pdf', 'zmUHyy.pdf', 'RKKln.pdf']
['tkThWexC.pdf', 'XYbzKxW.pdf', 'rFJdvkwcC.pdf', 'XPWqvQ.pdf', 'wpobIFyB.pdf']
['SpqndvVPv.pdf', 'rzgQQR.pdf']
[]
['fVCTKqcuCZ.pdf']
INVALID
INVALID`
      },
      {
        id: 'base-test-3',
        name: 'Test 3: test group_names_by_lastname',
        inputText: `tgnbl
numtest = 7
['Phạm Đức Yến', 'Lý Khánh Quân', '   Phạm Quốc    An  ', 'Đỗ Minh Tâm']
['Đặng Quân', 'Đặng Văn Nghĩa', 'Lý Thị Phúc', 'Lý Minh Tâm']
[' Nguyễn   Khánh   Gia Khánh   ', '   Vũ   Thị   Quân  ', '  Hồ Minh   Hải  ', '  Đỗ   Đức Lan ', '  Bùi   Quốc Bảo  ', 'Nguyễn Thị An']
['Nguyễn Giang', 'Nguyễn Hữu Uyên', 'Đặng Thị Khánh Phúc', 'Nguyễn Minh Giang', 'Nguyễn Châu', 'Nguyễn Văn An', 'Nguyễn Thị Sơn']
['Lê Oanh', 'Huỳnh Văn Uyên', 'Phan An', 'Hoàng Hữu Hà', 'Lê Minh', '   Dương   Quốc Phúc  ', 'Phan Đức Thanh An']
['Huỳnh Văn Nghĩa', 'Phan Thị Yến', 'Phan Khánh Minh 123', 'Hoàng Lan', 'Ngô Hữu Dương', 'Huỳnh Thị Tâm', 'Lê Nam']
['Nguyễn Minh Lan', 'Phạm Đức An', 'Đỗ Thanh Quân', 'Trần Minh N@m']`,
        expectedOutput: `{'Phạm': ['Phạm Đức Yến', 'Phạm Quốc An'], 'Lý': ['Lý Khánh Quân'], 'Đỗ': ['Đỗ Minh Tâm']}
{'Đặng': ['Đặng Quân', 'Đặng Văn Nghĩa'], 'Lý': ['Lý Thị Phúc', 'Lý Minh Tâm']}
{'Nguyễn': ['Nguyễn Khánh Gia Khánh', 'Nguyễn Thị An'], 'Vũ': ['Vũ Thị Quân'], 'Hồ': ['Hồ Minh Hải'], 'Đỗ': ['Đỗ Đức Lan'], 'Bùi': ['Bùi Quốc Bảo']}
{'Nguyễn': ['Nguyễn Giang', 'Nguyễn Hữu Uyên', 'Nguyễn Minh Giang', 'Nguyễn Châu', 'Nguyễn Văn An', 'Nguyễn Thị Sơn'], 'Đặng': ['Đặng Thị Khánh Phúc']}
{'Lê': ['Lê Oanh', 'Lê Minh'], 'Huỳnh': ['Huỳnh Văn Uyên'], 'Phan': ['Phan An', 'Phan Đức Thanh An'], 'Hoàng': ['Hoàng Hữu Hà'], 'Dương': ['Dương Quốc Phúc']}
INVALID
INVALID`
      },
      {
        id: 'base-test-4',
        name: 'Test 4: test apply_blue_tint',
        inputText: `tabt
numtest = 7
([[[  1,   9,  39]]], 0.2)
([[[134, 125,  64], [196,  26,  35]], [[187, 105, 184], [115,  16, 246]]], 0.82)
([[[ 77, 200,   4], [250,  77, 153], [126, 246,  29]], [[ 22, 194,  22], [116,  58,   0], [181, 156, 189]], [[178, 122, 179], [228,  11,   5], [ 90, 100, 110]]], 0.7)
([[[197,   7,  50], [159, 204,  95]], [[185,  50,  28], [  0, 164, 202]]], 0.0)
([[[130,  42, 102]], [[233, 182,  81]], [[ 86,  74, 205]], [[122, 233, 142]]], 1.0)
([[ 27, 100], [178,  18]], 0.5)
([[[224, 185, 129], [200, 249,  82]], [[239, 194,   7], [ 27, 111,  77]]], 1.5)`,
        expectedOutput: `[[[0, 8, 82]]]
[[[79, 73, 220], [115, 15, 215]], [[110, 61, 242], [67, 9, 253]]]
[[[50, 130, 179], [162, 50, 224], [81, 159, 187]], [[14, 126, 185], [75, 37, 178], [117, 101, 235]], [[115, 79, 232], [148, 7, 180], [58, 65, 211]]]
[[[197, 7, 50], [159, 204, 95]], [[185, 50, 28], [0, 164, 202]]]
[[[65, 21, 255]], [[116, 91, 255]], [[43, 37, 255]], [[61, 116, 255]]]
'INVALID'
'INVALID'`
      }
    ]
  },
  {
    id: 'student-manager',
    code: 'VPL-02',
    title: 'Bài 2: Student.py & StudentManager.py (OOP & Quản lý sinh viên)',
    difficulty: 'Trung bình - Khó',
    topic: 'OOP & Xử lý file CSV',
    supportedLanguages: ['python'],
    description: `Hoàn thiện 2 file \`Student.py\` và \`StudentManager.py\`:
- Trong \`Student.py\`:
  1. \`Student.update_gpa(self, course)\`
  2. \`Course.get_fee(self)\`
- Trong \`StudentManager.py\`:
  1. \`read_student_from_file(file_name)\`
  2. \`read_course_from_file(file_name, list_students)\`
  3. \`find_best_student_fee(list_course)\`
  4. \`find_best_student(list_student, list_course, semester)\`
  5. \`get_course_rankd(list_course)\``,
    inputFormat: 'Test 1-2 nhận dữ liệu inline (tug, tgf). Test 3-8 đọc dữ liệu từ file CSV (student.csv, course.csv).',
    outputFormat: 'In kết quả theo đúng định dạng __str__ hoặc danh sách tuple/sid tương ứng.',
    constraints: [
      'grade trong thang [0-4.0], GPA tích lũy tính theo trung bình trọng số theo tín chỉ.',
      'Course.get_fee(): >3.6 miễn học phí; 2.8<=grade<=3.6 đóng base_fee; 2<=grade<2.8 đóng 1.1*base_fee; <2 đóng 2*base_fee.',
      'get_course_rankd: rank = 0.6 * (TB sinh viên KHOA ĐÓ) + 0.4 * (TB sinh viên KHOA NGOÀI), round(rank, 2).'
    ],
    files: [
      {
        name: 'Student.py',
        language: 'python',
        isMain: false,
        starterCode: `class Student:
    """
    Lớp mô tả một sinh viên bao gồm các thông tin sau:

    sid : (str) mã sinh viên có dạng [MPC]yyyyabcd
        M: đại diện cho sinh viên khoa Toán
        P: đại diện cho sinh viên khoa Lý
        C: đại diện cho sinh viên khoa Hóa
        Ví dụ: M20201234, P20211111, C20250000

    name : (str) họ tên sinh viên
    bday : (int) (year) năm sinh
    total_credit : (int) tổng số tín chỉ tích lũy
    gpa : (float) điểm GPA tính đến hiện tại (thang 4.0)

    Gợi ý:
    - Có thể dùng set_gpa()/get_gpa() để cập nhật/lấy GPA (tương tự Driver.set_salary/get_salary).
    - Có thể suy ra khoa từ ký tự đầu của sid (tương tự Driver.set_client()).
    """

    def __init__(self, sid, name, bday, total_credit, gpa) -> None:
        self.sid = sid
        self.name = name
        self.bday = bday
        self.total_credit = total_credit
        self.set_faculty()
        self.set_gpa(gpa)

    def set_faculty(self):
        # Sinh viên không cần thực hiện gì hàm này.
        """
        faculty: (str) khoa của sinh viên, suy ra từ sid.
        - sid bắt đầu 'M' => khoa Toán
        - sid bắt đầu 'P' => khoa Lý
        - sid bắt đầu 'C' => khoa Hóa
        """
        self.__faculty = self.sid[0]

    def get_faculty(self):
        # Hàm trả về thông tin khoa của sinh viên
        # Sinh viên không cần thực hiện hàm này.
        return self.__faculty

    def set_gpa(self, gpa):
        # Sinh viên không cần thực hiện hàm này.
        self.__gpa = gpa

    def get_gpa(self):
        # Sinh viên không cần thực hiện hàm này.
        return self.__gpa

    def update_gpa(self, course):
        """
        Sinh viên cần thực hiện hàm này.
        Update GPA dựa vào course object (course thuộc về chính sinh viên này).
        Yêu cầu:
        - Cập nhật GPA tích lũy theo trung bình trọng số theo tín chỉ:
            new_gpa = (old_gpa*old_credits + course_point*course.credit) / (old_credits + course.credit)
        - Cập nhật total_credit = total_credit + course.credit

        Tiền cập nhật GPA:
        - Dùng set_gpa() để cập nhật GPA mới
        - Dùng get_gpa() để lấy GPA hiện tại
        """
        pass

    def __str__(self) -> str:
        # hàm in ra đối tượng Student. Sinh viên không cần thực hiện gì hàm này.
        return (
            f"{{sid: {self.sid:s}, name: {self.name:s}, bday: {self.bday:d}, "
            f"total_credit: {self.total_credit:d}, gpa: {self.get_gpa():.2f}}}"
        )


class Course:
    """
    Lớp mô tả một course (một lượt học: 1 sinh viên học 1 môn trong 1 học kỳ) bao gồm:

    cid: (str) mã môn học có dạng [(MAT)(PHY)(CHE)]abcd
        Ví dụ: MAT2400
        Một số ví dụ:
        ['MAT2400', 'MAT3514', 'MAT1208', 'PHY1109', 'PHY2307', 'PHY4055', 'CHE1011', 'CHE2213', 'CHE2309']

    name: (str) tên course
    semester: (int) học kỳ (1 hoặc 2)
    student: (Student) đối tượng student tham gia học môn đó
    grade: (float) [0-4.0] điểm thi thang 4.0
    credit: (int) tín chỉ của course
    base_fee: (float/int) học phí cơ sở của môn học
    __course_fee: (float) học phí môn học của sinh viên đó (private)

    Phương thức cần cài đặt:
    - get_fee(): trả về học phí theo điểm thi và cập nhật __course_fee
    """

    def __init__(self, cid, name, semester, student, grade, credit, base_fee) -> None:
        self.cid = cid
        self.name = name
        self.semester = semester
        self.student = student
        self.grade = grade
        self.credit = credit
        self.base_fee = base_fee

        self.set_department()
        self.set_course_fee(None)
        self.get_fee()  # giống Ticket.reward(): gọi để tính/cập nhật học phí (sinh viên sẽ cài đặt)

    def set_department(self):
        # Sinh viên không cần thực hiện gì hàm này.
        """
        department: (str) khoa của course, suy ra từ cid.
        - cid bắt đầu 'MAT' => khoa Toán
        - cid bắt đầu 'PHY' => khoa Lý
        - cid bắt đầu 'CHE' => khoa Hóa
        """
        self.__department = self.cid[:3]

    def get_department(self):
        # Sinh viên không cần thực hiện gì hàm này.
        return self.__department

    def set_course_fee(self, fee):
        # Sinh viên không cần thực hiện gì hàm này.
        self.__course_fee = fee

    def get_course_fee(self):
        # Sinh viên không cần thực hiện gì hàm này.
        return self.__course_fee

    def get_fee(self):
        """
        Sinh viên cần thực hiện hàm này.

        Trả về học phí của sinh viên dựa vào điểm thi (grade):
        - nếu grade > 3.6        : miễn học phí
        - nếu 2.8 <= grade <= 3.6 : đóng bằng base_fee
        - nếu 2 <= grade < 2.8    : đóng bằng 1.1 * base_fee
        - nếu grade < 2           : đóng bằng 2 * base_fee (học lại)

        Lưu ý:
        - Sau khi tính fee, cần lưu vào __course_fee bằng set_course_fee(fee)
        - Hàm trả về fee vừa tính
        """
        self.set_course_fee(0)
        return 0.0

    def __str__(self) -> str:
        # hàm in ra đối tượng Course. Sinh viên không cần thực hiện gì hàm này.
        return (
            f"{{cid: {self.cid:s}, name: {self.name:s}, semester: {self.semester:d}, "
            f"sid: {self.student.sid:s}, grade: {self.grade:.2f}, "
            f"credit: {self.credit:d}, base_fee: {self.base_fee:d}}}"
        )
`
      },
      {
        name: 'StudentManager.py',
        language: 'python',
        isMain: true,
        starterCode: `from Student import Student, Course

def read_student_from_file(file_name):
    """
    Hàm đọc file dữ liệu về sinh viên. Hàm này thực hiện việc đọc dữ liệu
    các sinh viên từ tệp có tên file_name, sau đó tạo ra các đối tượng
    Student tương ứng và lưu vào một danh sách, sau khi kết thúc việc đọc dữ liệu,
    hàm này trả lại một danh sách các sinh viên đã tạo được.

    Dữ liệu trong tệp file_name được lưu dưới dạng csv
    dòng đầu tiên là tên các thuộc tính: sid,name,bday,total_credit,gpa
    các dòng tiếp theo, mỗi dòng chứa thông tin của 1 sinh viên, mỗi thông tin cách nhau bởi 1 dấu phẩy

    Ví dụ:
    sid,name,bday,total_credit,gpa
    C20202938,Bùi Thảo Mai,2007,74,3.81
    C20203164,Trần Ngọc Dũng,2007,50,3.41
    C20204279,Bùi Minh Em,2002,75,3.44

    output: list[Student]

    CHÚ Ý ĐẾN KIỂU DỮ LIỆU CỦA TỪNG THUỘC TÍNH:
    - bday: int
    - total_credit: int
    - gpa: float
    """
    pass

def read_course_from_file(file_name, list_students):
    """
    Hàm đọc file dữ liệu về course. Hàm này thực hiện việc đọc dữ liệu
    các course từ tệp có tên file_name, sau đó tạo ra các đối tượng
    Course tương ứng và lưu vào một danh sách, sau khi kết thúc việc đọc dữ liệu,
    hàm này trả lại một danh sách các course đã tạo được.

    file_name chứa thông tin về course được lưu dưới dạng csv
    Dòng đầu tiên là tên các thuộc tính của dữ liệu:
    cid,name,semester,student_sid,grade,credit,base_fee

    cid: mã course (mã môn) ví dụ MAT2400
    name: tên môn học
    semester: học kỳ (1 hoặc 2)
    student_sid: mã sinh viên tham gia môn đó
    grade: điểm thi [0-100]
    credit: tín chỉ
    base_fee: học phí cơ sở

    Lưu ý:
    - Thuộc tính student của lớp Course là một đối tượng thuộc lớp Student
      có sid tương ứng với student_sid được cung cấp.
      Đối tượng Student này được lấy từ list_students.
    - Sau khi tạo Course, cần gọi student.update_gpa(course) để cập nhật GPA tích lũy.

    Ví dụ:
    cid,name,semester,student_sid,grade,credit,base_fee
    CHE1011,Hóa đại cương,1,C20202938,3.49,3,1000000
    CHE2213,Hóa hữu cơ,1,C20202938,2.68,3,950000
    PHY1109,Vật lý đại cương,1,C20202938,2.73,3,1100000

    output: list[Course]

    CHÚ Ý ĐẾN KIỂU DỮ LIỆU CỦA TỪNG THUỘC TÍNH:
    - semester: int
    - grade: float (hoặc int)
    - credit: int
    - base_fee: float (hoặc int)
    """
    pass

def find_best_student_fee(list_course):
    """
    Tìm ra danh sách 10 sinh viên có TỔNG HỌC PHÍ CAO NHẤT.

    Input:
    - list_course: list[Course]

    Mô tả:
    - Tổng học phí của một sinh viên = tổng học phí của tất cả course mà sinh viên học.

    Sắp xếp:
    - Sắp xếp giảm dần theo tổng học phí
    - Nếu cùng tổng học phí thì sắp xếp tăng dần theo sid

    Output:
    - list[Student] gồm tối đa 10 sinh viên
    """
    pass

def find_best_student(list_student, list_course, semester):
    """
    Tìm ra danh sách 10 sinh viên có GPA CAO NHẤT theo học kỳ.

    Input:
    - list_student: list[Student]
    - list_course: list[Course]
    - semester: int (1 hoặc 2)

    Mô tả:
    - GPA theo học kỳ được tính từ các Course có course.semester == semester của sinh viên đó.
    - GPA theo học kỳ phải tính theo "trung bình trọng số theo tín chỉ".

    Sắp xếp:
    - Sắp xếp giảm dần theo GPA học kỳ
    - Nếu cùng GPA học kỳ thì sắp xếp tăng dần theo sid

    Output:
    - list[Student id] gồm tối đa 10 sinh viên
    """
    pass

def get_course_rankd(list_course):
    """
    Tính rank cho từng course (theo cid) và trả về danh sách (cid, rank).

    Rank của một course được tính như sau:
        rank = 0.6 * (điểm thi TB của sinh viên KHOA ĐÓ học course đó)
             + 0.4 * (điểm thi TB của sinh viên KHOA NGOÀI học course đó)

    Quy ước xác định khoa:
    - Student.sid bắt đầu bằng:
        'M' => khoa Toán
        'P' => khoa Lý
        'C' => khoa Hóa
    - Course.cid bắt đầu bằng:
        'MAT' => course thuộc khoa Toán
        'PHY' => course thuộc khoa Lý
        'CHE' => course thuộc khoa Hóa

    Ví dụ:
    - Course MAT2400:
        + nhóm "sinh viên trong khoa" = sinh viên sid bắt đầu 'M' học MAT2400
        + nhóm "sinh viên khoa ngoài" = sinh viên sid bắt đầu 'P' hoặc 'C' học MAT2400

    Yêu cầu:
    - Trả về list[tuple] gồm (cid, rank) cho mỗi cid xuất hiện trong list_course.
    - rank được làm tròn đến 2 chữ số có nghĩa (dùng hàm round).
    - Sắp xếp theo thứ tự tăng dần của rank, nếu cùng rank thì theo cid tăng dần.

    Output:
    - list[tuple[str, float]]
      Ví dụ: [('CHE1011', 58.0), ('MAT2400', 67.0), ...]
    """
    pass
`
      }
    ],
    testCases: [
      {
        id: 'stu-test-1',
        name: 'Test 1: test_update_gpa (inline)',
        inputText: `tug
{'sid': 'M20201234', 'name': 'Nguyễn Văn An', 'bday': 2002, 'total_credit': 30, 'gpa': 3.10}
{'sid': 'P20211111', 'name': 'Trần Thị Bích', 'bday': 2003, 'total_credit': 45, 'gpa': 2.75}
{'sid': 'C20250000', 'name': 'Lê Minh Châu', 'bday': 2004, 'total_credit': 60, 'gpa': 3.55}

{'cid': 'MAT2400', 'name': 'Đại số tuyến tính', 'semester': 1, 'student_sid': 'M20201234', 'grade': 3.9, 'credit': 3, 'base_fee': 900000}
{'cid': 'PHY1109', 'name': 'Vật lý đại cương', 'semester': 1, 'student_sid': 'M20201234', 'grade': 2.9, 'credit': 4, 'base_fee': 1100000}
{'cid': 'CHE1011', 'name': 'Hóa đại cương', 'semester': 2, 'student_sid': 'P20211111', 'grade': 2.4, 'credit': 3, 'base_fee': 1000000}
{'cid': 'MAT3514', 'name': 'Toán rời rạc', 'semester': 2, 'student_sid': 'C20250000', 'grade': 1.7, 'credit': 3, 'base_fee': 1100000}`,
        expectedOutput: `{sid: M20201234, name: Nguyễn Văn An, bday: 2002, total_credit: 37, gpa: 3.14}
{sid: P20211111, name: Trần Thị Bích, bday: 2003, total_credit: 48, gpa: 2.73}
{sid: C20250000, name: Lê Minh Châu, bday: 2004, total_credit: 63, gpa: 3.46}`
      },
      {
        id: 'stu-test-2',
        name: 'Test 2: test_get_fee (inline)',
        inputText: `tgf
{'sid': 'M20201234', 'name': 'Nguyễn Văn An', 'bday': 2002, 'total_credit': 30, 'gpa': 3.10}
{'sid': 'P20211111', 'name': 'Trần Thị Bích', 'bday': 2003, 'total_credit': 45, 'gpa': 2.75}
{'sid': 'C20250000', 'name': 'Lê Minh Châu', 'bday': 2004, 'total_credit': 60, 'gpa': 3.55}

{'cid': 'MAT2400', 'name': 'Đại số tuyến tính', 'semester': 1, 'student_sid': 'M20201234', 'grade': 3.9, 'credit': 3, 'base_fee': 900000}
{'cid': 'PHY1109', 'name': 'Vật lý đại cương', 'semester': 1, 'student_sid': 'M20201234', 'grade': 2.9, 'credit': 4, 'base_fee': 1100000}
{'cid': 'CHE1011', 'name': 'Hóa đại cương', 'semester': 2, 'student_sid': 'P20211111', 'grade': 2.4, 'credit': 3, 'base_fee': 1000000}
{'cid': 'MAT3514', 'name': 'Toán rời rạc', 'semester': 2, 'student_sid': 'C20250000', 'grade': 1.7, 'credit': 3, 'base_fee': 1100000}`,
        expectedOutput: `MAT2400:0
PHY1109:1100000
CHE1011:1100000
MAT3514:2200000`
      },
      {
        id: 'stu-test-3',
        name: 'Test 3: test_read_student_from_file',
        inputText: `trsff`,
        expectedOutput: `{sid: C20202938, name: Bùi Thảo Mai, bday: 2007, total_credit: 74, gpa: 3.81}
{sid: C20220653, name: Võ Thị Tú, bday: 2006, total_credit: 81, gpa: 4.00}
{sid: C20234065, name: Lê Gia Nhi, bday: 2005, total_credit: 75, gpa: 3.41}
{sid: M20206224, name: Dương Văn Uyên, bday: 2004, total_credit: 43, gpa: 2.95}
{sid: M20221674, name: Phạm Gia Long, bday: 2002, total_credit: 74, gpa: 1.28}
{sid: M20251139, name: Dương Thảo Dũng, bday: 2003, total_credit: 76, gpa: 3.56}
{sid: P20210117, name: Hồ Văn Linh, bday: 2004, total_credit: 77, gpa: 2.30}
{sid: P20220344, name: Trần Văn Chi, bday: 2003, total_credit: 47, gpa: 1.87}
{sid: P20257062, name: Lê Thu Nhi, bday: 2004, total_credit: 62, gpa: 1.67}`
      },
      {
        id: 'stu-test-4',
        name: 'Test 4: test_read_course_from_file',
        inputText: `trcff`,
        expectedOutput: `{cid: CHE1011, name: Hóa đại cương, semester: 1, sid: C20202938, grade: 3.49, credit: 3, base_fee: 1000000}
{cid: CHE2309, name: Hóa vô cơ, semester: 1, sid: C20219512, grade: 2.75, credit: 2, base_fee: 950000}
{cid: CHE2309, name: Hóa vô cơ, semester: 1, sid: C20225753, grade: 3.51, credit: 2, base_fee: 950000}
{cid: MAT1208, name: Giải tích, semester: 1, sid: C20251684, grade: 3.39, credit: 4, base_fee: 1150000}
{cid: CHE2309, name: Hóa vô cơ, semester: 1, sid: M20206224, grade: 3.04, credit: 2, base_fee: 950000}
{cid: CHE1011, name: Hóa đại cương, semester: 1, sid: M20218928, grade: 3.68, credit: 3, base_fee: 1000000}
{cid: MAT3514, name: Toán rời rạc, semester: 1, sid: M20233611, grade: 3.77, credit: 3, base_fee: 1100000}
{cid: MAT2400, name: Đại số tuyến tính, semester: 2, sid: M20255925, grade: 3.29, credit: 3, base_fee: 900000}
{cid: PHY2307, name: Cơ nhiệt, semester: 2, sid: P20210117, grade: 3.28, credit: 3, base_fee: 1100000}
{cid: MAT3514, name: Toán rời rạc, semester: 2, sid: P20218834, grade: 1.92, credit: 3, base_fee: 1100000}
{cid: MAT1208, name: Giải tích, semester: 1, sid: P20247744, grade: 2.18, credit: 4, base_fee: 1150000}`
      },
      {
        id: 'stu-test-5',
        name: 'Test 5: test_find_best_student_fee',
        inputText: `tfbsf`,
        expectedOutput: `{sid: M20206224, name: Dương Văn Uyên, bday: 2004, total_credit: 43, gpa: 2.81}
{sid: M20251824, name: Trần Ngọc Vi, bday: 2004, total_credit: 79, gpa: 2.69}
{sid: P20237651, name: Đỗ Gia Giang, bday: 2007, total_credit: 70, gpa: 2.68}
{sid: M20255925, name: Võ Bảo Hà, bday: 2003, total_credit: 90, gpa: 3.38}
{sid: C20217541, name: Hồ Tuấn Linh, bday: 2003, total_credit: 75, gpa: 2.37}
{sid: P20250887, name: Đặng Văn Trí, bday: 2004, total_credit: 41, gpa: 2.68}
{sid: C20222608, name: Lê Ngọc Trí, bday: 2004, total_credit: 45, gpa: 1.99}
{sid: P20210117, name: Hồ Văn Linh, bday: 2004, total_credit: 77, gpa: 2.42}
{sid: P20234092, name: Trần Anh Quân, bday: 2002, total_credit: 92, gpa: 3.27}
{sid: M20249863, name: Bùi Thu Trang, bday: 2007, total_credit: 51, gpa: 2.11}`
      },
      {
        id: 'stu-test-6',
        name: 'Test 6: test_find_best_student sem1',
        inputText: `tfbs1`,
        expectedOutput: `P20205413
C20234065
M20209674
M20213811
M20230520
P20237651
P20208423
C20220626
M20233611
P20226939`
      },
      {
        id: 'stu-test-7',
        name: 'Test 7: test_find_best_student sem2',
        inputText: `tfbs2`,
        expectedOutput: `C20213652
M20258935
M20231291
C20220653
P20211104
P20214562
M20209195
C20225753
M20213811
M20221674`
      },
      {
        id: 'stu-test-8',
        name: 'Test 8: test_get_course_rankd',
        inputText: `tgcr`,
        expectedOutput: `('PHY1109', 2.93)
('MAT3514', 2.96)
('CHE1011', 2.97)
('MAT1208', 2.99)
('CHE2213', 3.0)
('MAT2400', 3.02)
('PHY2307', 3.02)
('PHY4055', 3.05)
('CHE2309', 3.08)`
      }
    ]
  }
];
