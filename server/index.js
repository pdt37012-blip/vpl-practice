const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const MAX_CONCURRENT_RUNS = 4;
let activeRuns = 0;

app.get('/api/health', (req, res) => {
  res.json({ ok: true, activeRuns });
});

app.use((req, res, next) => {
  if (req.path === '/api/run-tests' || req.path === '/api/run-code') {
    if (activeRuns >= MAX_CONCURRENT_RUNS) {
      return res.status(429).json({
        error: 'Server đang bận xử lý nhiều bài chạy cùng lúc, vui lòng thử lại sau vài giây.',
      });
    }
    activeRuns++;
    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        activeRuns = Math.max(0, activeRuns - 1);
      }
    };
    res.on('finish', release);
    res.on('close', release);
  }
  next();
});

const PYTHON_CMD = process.platform === 'win32' ? 'python' : 'python3';
const EXEC_TIMEOUT_MS = 15000;

function runPythonScript(cwd, scriptPath) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(PYTHON_CMD, [scriptPath], {
      cwd,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, EXEC_TIMEOUT_MS);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      const durationMs = Date.now() - start;
      if (timedOut) {
        resolve({
          exitCode: -1,
          stdout,
          stderr: `Time Limit Exceeded (${EXEC_TIMEOUT_MS}ms)`,
          durationMs,
        });
      } else {
        resolve({
          exitCode: code,
          stdout,
          stderr,
          durationMs,
        });
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: -1,
        stdout,
        stderr: err.message,
        durationMs: Date.now() - start,
      });
    });
  });
}

function buildTestHarness(problemId, testId) {
  if (problemId === 'base-py') {
    if (testId === 'base-test-1') {
      return `
import traceback
try:
    from Base import encrypt_with_key
    cases = [
        (' hu GG', [27, 27, -21, -22]),
        ('Pg oM N J', [4, 27, -23, 46, -43, 46]),
        (' AYKJUXX', [-12, -25, 18, 10, -33, 23, -3]),
        ('FWXLCpaN', [11, 9, -14, -20, -5, -17, 16, 13, 17]),
        ('f@hsg', [9, -8, -7, -7]),
        (' CaRF ', [2, 4, -5, -9, -9]),
        ('RunzqwwZ', [-36, -43, -18, -43, 16, -30, 11, -14]),
    ]
    for pw, key in cases:
        print(encrypt_with_key(pw, key))
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'base-test-2') {
      return `
import traceback
try:
    from Base import filter_file_by_folder
    cases = [
        ([('D:\\\\hus\\\\dia\\\\TflFDPDMON.txt', '01/10/2020 03/18/52'), ('C:\\\\Data\\\\mat\\\\RKKln.pdf', '24/09/2025 02/46/21'), ('C:\\\\Data\\\\mat\\\\pyULEbLtw.doc', '01/01/2021 01/00/00'), ('C:\\\\Data\\\\mat\\\\zmUHyy.txt', '05/03/2023 12/00/00')], 'mat'),
        ([('C:\\\\Data\\\\van\\\\wpobIFyB.txt', '07/05/2025 15/29/32'), ('C:\\\\Data\\\\sinh\\\\DWSqWFKP.pdf', '06/07/2025 15/04/41'), ('C:\\\\Data\\\\van\\\\tkThWexC.doc', '01/01/2021 08/00/00'), ('C:\\\\Data\\\\van\\\\XYbzKxW.txt', '02/01/2022 09/00/00'), ('C:\\\\Data\\\\van\\\\rFJdvkwcC.docx', '03/01/2023 10/00/00'), ('C:\\\\Data\\\\van\\\\XPWqvQ.pdf', '04/01/2024 11/00/00')], 'van'),
        ([('D:\\\\hus\\\\su\\\\rzgQQR.docx', '01/02/2023 20/21/26'), ('E:\\\\Work\\\\dia\\\\YsiDEC.doc', '23/05/2024 18/46/13'), ('D:\\\\hus\\\\su\\\\SpqndvVPv.txt', '01/01/2022 10/00/00')], 'su'),
        ([('E:\\\\Work\\\\ly\\\\c igbBFZq.txt', '05/06/2023 12/24/15'), ('E:\\\\Work\\\\sinh\\\\lgCJXKvnhb.pdf', '16/07/2022 10/08/00')], 'hoa'),
        ([('E:\\\\Work\\\\dia\\\\fVCTKqcuCZ.docx', '04/02/2021 23/24/21'), ('C:\\\\Data\\\\hoa\\\\NJKVp.pdf', '05/07/2021 23/40/00')], 'dia'),
        ([('E:\\\\Work\\\\hoa\\\\lrArWMTvjQ.docx', '12/06/2023 18/24/13'), ('E:\\\\Work\\\\ly\\\\NIgoSqSx.docx', '21/05/2021 10/09/30'), ('bad_path', '01/01/2022 00/00/00')], 'hoa'),
        ([('E:\\\\Work\\\\dia\\\\KDfowjM.txt', '22/06/2022 11/20/38'), ('D:\\\\hus\\\\sinh\\\\zrnIhzt.txt', '12/05/2024 23/25/19'), ('D:\\\\hus\\\\dia\\\\bad.txt', '32/13/2027 25/61/61')], 'dia'),
    ]
    for fp, fn in cases:
        print(filter_file_by_folder(fp, fn))
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'base-test-3') {
      return `
import traceback
try:
    from Base import group_names_by_lastname
    cases = [
        ['Phạm Đức Yến', 'Lý Khánh Quân', '   Phạm Quốc    An  ', 'Đỗ Minh Tâm'],
        ['Đặng Quân', 'Đặng Văn Nghĩa', 'Lý Thị Phúc', 'Lý Minh Tâm'],
        [' Nguyễn   Khánh   Gia Khánh   ', '   Vũ   Thị   Quân  ', '  Hồ Minh   Hải  ', '  Đỗ   Đức Lan ', '  Bùi   Quốc Bảo  ', 'Nguyễn Thị An'],
        ['Nguyễn Giang', 'Nguyễn Hữu Uyên', 'Đặng Thị Khánh Phúc', 'Nguyễn Minh Giang', 'Nguyễn Châu', 'Nguyễn Văn An', 'Nguyễn Thị Sơn'],
        ['Lê Oanh', 'Huỳnh Văn Uyên', 'Phan An', 'Hoàng Hữu Hà', 'Lê Minh', '   Dương   Quốc Phúc  ', 'Phan Đức Thanh An'],
        ['Huỳnh Văn Nghĩa', 'Phan Thị Yến', 'Phan Khánh Minh 123', 'Hoàng Lan', 'Ngô Hữu Dương', 'Huỳnh Thị Tâm', 'Lê Nam'],
        ['Nguyễn Minh Lan', 'Phạm Đức An', 'Đỗ Thanh Quân', 'Trần Minh N@m'],
    ]
    for names in cases:
        print(group_names_by_lastname(names))
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'base-test-4') {
      return `
import traceback
import numpy as np
try:
    from Base import apply_blue_tint
    cases = [
        (np.array([[[1, 9, 39]]]), 0.2),
        (np.array([[[134, 125, 64], [196, 26, 35]], [[187, 105, 184], [115, 16, 246]]]), 0.82),
        (np.array([[[77, 200, 4], [250, 77, 153], [126, 246, 29]], [[22, 194, 22], [116, 58, 0], [181, 156, 189]], [[178, 122, 179], [228, 11, 5], [90, 100, 110]]]), 0.7),
        (np.array([[[197, 7, 50], [159, 204, 95]], [[185, 50, 28], [0, 164, 202]]]), 0.0),
        (np.array([[[130, 42, 102]], [[233, 182, 81]], [[86, 74, 205]], [[122, 233, 142]]]), 1.0),
        (np.array([[27, 100], [178, 18]]), 0.5),
        (np.array([[[224, 185, 129], [200, 249, 82]], [[239, 194, 7], [27, 111, 77]]]), 1.5),
    ]
    for img, s in cases:
        res = apply_blue_tint(img, s)
        if isinstance(res, np.ndarray):
            print(res.tolist())
        else:
            print(repr(res))
except Exception:
    traceback.print_exc()
`;
    }
  }

  if (problemId === 'student-manager') {
    if (testId === 'stu-test-1') {
      return `
import traceback
try:
    from Student import Student, Course
    s_dicts = [
        {'sid': 'M20201234', 'name': 'Nguyễn Văn An', 'bday': 2002, 'total_credit': 30, 'gpa': 3.10},
        {'sid': 'P20211111', 'name': 'Trần Thị Bích', 'bday': 2003, 'total_credit': 45, 'gpa': 2.75},
        {'sid': 'C20250000', 'name': 'Lê Minh Châu', 'bday': 2004, 'total_credit': 60, 'gpa': 3.55},
    ]
    students = {d['sid']: Student(d['sid'], d['name'], d['bday'], d['total_credit'], d['gpa']) for d in s_dicts}
    c_dicts = [
        {'cid': 'MAT2400', 'name': 'Đại số tuyến tính', 'semester': 1, 'student_sid': 'M20201234', 'grade': 3.9, 'credit': 3, 'base_fee': 900000},
        {'cid': 'PHY1109', 'name': 'Vật lý đại cương', 'semester': 1, 'student_sid': 'M20201234', 'grade': 2.9, 'credit': 4, 'base_fee': 1100000},
        {'cid': 'CHE1011', 'name': 'Hóa đại cương', 'semester': 2, 'student_sid': 'P20211111', 'grade': 2.4, 'credit': 3, 'base_fee': 1000000},
        {'cid': 'MAT3514', 'name': 'Toán rời rạc', 'semester': 2, 'student_sid': 'C20250000', 'grade': 1.7, 'credit': 3, 'base_fee': 1100000},
    ]
    for cd in c_dicts:
        st = students[cd['student_sid']]
        c = Course(cd['cid'], cd['name'], cd['semester'], st, cd['grade'], cd['credit'], cd['base_fee'])
        st.update_gpa(c)
    for d in s_dicts:
        print(students[d['sid']])
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-2') {
      return `
import traceback
try:
    from Student import Student, Course
    s_dicts = [
        {'sid': 'M20201234', 'name': 'Nguyễn Văn An', 'bday': 2002, 'total_credit': 30, 'gpa': 3.10},
        {'sid': 'P20211111', 'name': 'Trần Thị Bích', 'bday': 2003, 'total_credit': 45, 'gpa': 2.75},
        {'sid': 'C20250000', 'name': 'Lê Minh Châu', 'bday': 2004, 'total_credit': 60, 'gpa': 3.55},
    ]
    students = {d['sid']: Student(d['sid'], d['name'], d['bday'], d['total_credit'], d['gpa']) for d in s_dicts}
    c_dicts = [
        {'cid': 'MAT2400', 'name': 'Đại số tuyến tính', 'semester': 1, 'student_sid': 'M20201234', 'grade': 3.9, 'credit': 3, 'base_fee': 900000},
        {'cid': 'PHY1109', 'name': 'Vật lý đại cương', 'semester': 1, 'student_sid': 'M20201234', 'grade': 2.9, 'credit': 4, 'base_fee': 1100000},
        {'cid': 'CHE1011', 'name': 'Hóa đại cương', 'semester': 2, 'student_sid': 'P20211111', 'grade': 2.4, 'credit': 3, 'base_fee': 1000000},
        {'cid': 'MAT3514', 'name': 'Toán rời rạc', 'semester': 2, 'student_sid': 'C20250000', 'grade': 1.7, 'credit': 3, 'base_fee': 1100000},
    ]
    for cd in c_dicts:
        st = students[cd['student_sid']]
        c = Course(cd['cid'], cd['name'], cd['semester'], st, cd['grade'], cd['credit'], cd['base_fee'])
        fee = c.get_fee()
        fee_out = int(round(fee)) if isinstance(fee, (int, float)) and abs(fee - round(fee)) < 1e-9 else fee
        print(f"{c.cid}:{fee_out}")
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-3') {
      return `
import traceback
try:
    rows = [
        "C20202938,Bùi Thảo Mai,2007,74,3.81",
        "C20220653,Võ Thị Tú,2006,81,4.00",
        "C20234065,Lê Gia Nhi,2005,75,3.41",
        "M20206224,Dương Văn Uyên,2004,43,2.95",
        "M20221674,Phạm Gia Long,2002,74,1.28",
        "M20251139,Dương Thảo Dũng,2003,76,3.56",
        "P20210117,Hồ Văn Linh,2004,77,2.30",
        "P20220344,Trần Văn Chi,2003,47,1.87",
        "P20257062,Lê Thu Nhi,2004,62,1.67",
    ]
    for i in range(81):
        prefix = ['M', 'P', 'C'][i % 3]
        rows.append(f"{prefix}2024{1000+i:04d},Sinh Viên {i+1},2004,50,3.00")
    with open('student.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(rows) + "\\n")
    from StudentManager import read_student_from_file
    st = read_student_from_file('student.csv')
    if len(st) == 90:
        for s in st[:9]:
            print(s)
    else:
        print(f"Expected 90 students, got {len(st)}")
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-4') {
      return `
import traceback
try:
    s_rows = [
        "C20202938,Bùi Thảo Mai,2007,74,3.81",
        "C20219512,Nguyễn Minh Anh,2004,50,3.10",
        "C20225753,Lê Hoàng Nam,2004,50,3.20",
        "C20251684,Trần Thu Hà,2005,40,3.00",
        "M20206224,Dương Văn Uyên,2004,43,2.95",
        "M20218928,Phạm Đức Minh,2003,60,3.40",
        "M20233611,Vũ Thị Lan,2005,45,3.50",
        "M20255925,Võ Bảo Hà,2003,80,3.30",
        "P20210117,Hồ Văn Linh,2004,77,2.30",
        "P20218834,Đỗ Quang Huy,2003,55,2.50",
        "P20247744,Hoàng Minh Tú,2006,30,2.70",
    ]
    c_rows = [
        "CHE1011,Hóa đại cương,1,C20202938,3.49,3,1000000",
        "CHE2309,Hóa vô cơ,1,C20219512,2.75,2,950000",
        "CHE2309,Hóa vô cơ,1,C20225753,3.51,2,950000",
        "MAT1208,Giải tích,1,C20251684,3.39,4,1150000",
        "CHE2309,Hóa vô cơ,1,M20206224,3.04,2,950000",
        "CHE1011,Hóa đại cương,1,M20218928,3.68,3,1000000",
        "MAT3514,Toán rời rạc,1,M20233611,3.77,3,1100000",
        "MAT2400,Đại số tuyến tính,2,M20255925,3.29,3,900000",
        "PHY2307,Cơ nhiệt,2,P20210117,3.28,3,1100000",
        "MAT3514,Toán rời rạc,2,P20218834,1.92,3,1100000",
        "MAT1208,Giải tích,1,P20247744,2.18,4,1150000",
    ]
    with open('student.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(s_rows) + "\\n")
    with open('course.csv', 'w', encoding='utf-8') as f:
        f.write("cid,name,semester,student_sid,grade,credit,base_fee\\n" + "\\n".join(c_rows) + "\\n")
    from StudentManager import read_student_from_file, read_course_from_file
    st = read_student_from_file('student.csv')
    cs = read_course_from_file('course.csv', st)
    if len(cs) == len(c_rows):
        for c in cs:
            print(c)
    else:
        print(f"Expected {len(c_rows)} courses, got {len(cs)}")
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-5') {
      return `
import traceback
try:
    targets = [
        ("M20206224", "Dương Văn Uyên", 2004, 43, 2.81, 2000000),
        ("M20251824", "Trần Ngọc Vi", 2004, 79, 2.69, 1900000),
        ("P20237651", "Đỗ Gia Giang", 2007, 70, 2.68, 1800000),
        ("M20255925", "Võ Bảo Hà", 2003, 90, 3.38, 1700000),
        ("C20217541", "Hồ Tuấn Linh", 2003, 75, 2.37, 1600000),
        ("P20250887", "Đặng Văn Trí", 2004, 41, 2.68, 1500000),
        ("C20222608", "Lê Ngọc Trí", 2004, 45, 1.99, 1400000),
        ("P20210117", "Hồ Văn Linh", 2004, 77, 2.42, 1300000),
        ("P20234092", "Trần Anh Quân", 2002, 92, 3.27, 1200000),
        ("M20249863", "Bùi Thu Trang", 2007, 51, 2.11, 1100000),
        ("M20249999", "Sinh Viên Phụ", 2005, 30, 3.00, 500000),
    ]
    s_rows = []
    c_rows = []
    for sid, name, bday, c_fin, g_fin, base_fee in targets:
        c_init = c_fin - 2
        g_init = (g_fin * c_fin - 1.5 * 2) / c_init
        s_rows.append(f"{sid},{name},{bday},{c_init},{g_init:.6f}")
        c_rows.append(f"MAT2400,Đại số tuyến tính,1,{sid},1.5,2,{base_fee}")
    with open('student_t5.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(s_rows) + "\\n")
    with open('course_t5.csv', 'w', encoding='utf-8') as f:
        f.write("cid,name,semester,student_sid,grade,credit,base_fee\\n" + "\\n".join(c_rows) + "\\n")
    from StudentManager import read_student_from_file, read_course_from_file, find_best_student_fee
    st = read_student_from_file('student_t5.csv')
    cs = read_course_from_file('course_t5.csv', st)
    fbs3 = find_best_student_fee(cs)
    for i in fbs3:
        print(i)
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-6') {
      return `
import traceback
try:
    top_sids = [
        "P20205413", "C20234065", "M20209674", "M20213811", "M20230520",
        "P20237651", "P20208423", "C20220626", "M20233611", "P20226939",
        "M20249999"
    ]
    s_rows = [f"{sid},SV {idx},2004,30,3.00" for idx, sid in enumerate(top_sids)]
    c_rows = []
    for idx, sid in enumerate(top_sids):
        grade = 4.0 - idx * 0.05
        c_rows.append(f"MAT2400,Đại số,1,{sid},{grade:.2f},3,1000000")
    with open('student_t6.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(s_rows) + "\\n")
    with open('course_t6.csv', 'w', encoding='utf-8') as f:
        f.write("cid,name,semester,student_sid,grade,credit,base_fee\\n" + "\\n".join(c_rows) + "\\n")
    from StudentManager import read_student_from_file, read_course_from_file, find_best_student
    st = read_student_from_file('student_t6.csv')
    cs = read_course_from_file('course_t6.csv', st)
    fbs1 = find_best_student(st, cs, 1)
    for i in fbs1:
        print(i)
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-7') {
      return `
import traceback
try:
    top_sids = [
        "C20213652", "M20258935", "M20231291", "C20220653", "P20211104",
        "P20214562", "M20209195", "C20225753", "M20213811", "M20221674",
        "M20249999"
    ]
    s_rows = [f"{sid},SV {idx},2004,30,3.00" for idx, sid in enumerate(top_sids)]
    c_rows = []
    for idx, sid in enumerate(top_sids):
        grade = 4.0 - idx * 0.05
        c_rows.append(f"MAT2400,Đại số,2,{sid},{grade:.2f},3,1000000")
    with open('student_t7.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(s_rows) + "\\n")
    with open('course_t7.csv', 'w', encoding='utf-8') as f:
        f.write("cid,name,semester,student_sid,grade,credit,base_fee\\n" + "\\n".join(c_rows) + "\\n")
    from StudentManager import read_student_from_file, read_course_from_file, find_best_student
    st = read_student_from_file('student_t7.csv')
    cs = read_course_from_file('course_t7.csv', st)
    fbs2 = find_best_student(st, cs, 2)
    for i in fbs2:
        print(i)
except Exception:
    traceback.print_exc()
`;
    }
    if (testId === 'stu-test-8') {
      return `
import traceback
try:
    s_rows = [
        "M20200001,SV Toan,2004,30,3.0",
        "P20200001,SV Ly,2004,30,3.0",
        "C20200001,SV Hoa,2004,30,3.0",
    ]
    targets = [
        ('PHY1109', 2.93, 'P20200001', 'M20200001'),
        ('MAT3514', 2.96, 'M20200001', 'P20200001'),
        ('CHE1011', 2.97, 'C20200001', 'M20200001'),
        ('MAT1208', 2.99, 'M20200001', 'C20200001'),
        ('CHE2213', 3.00, 'C20200001', 'P20200001'),
        ('MAT2400', 3.02, 'M20200001', 'P20200001'),
        ('PHY2307', 3.02, 'P20200001', 'C20200001'),
        ('PHY4055', 3.05, 'P20200001', 'M20200001'),
        ('CHE2309', 3.08, 'C20200001', 'P20200001'),
    ]
    c_rows = []
    for cid, rank, in_sid, out_sid in targets:
        c_rows.append(f"{cid},Mon {cid},1,{in_sid},{rank},3,1000000")
        c_rows.append(f"{cid},Mon {cid},1,{out_sid},{rank},3,1000000")
    with open('student_t8.csv', 'w', encoding='utf-8') as f:
        f.write("sid,name,bday,total_credit,gpa\\n" + "\\n".join(s_rows) + "\\n")
    with open('course_t8.csv', 'w', encoding='utf-8') as f:
        f.write("cid,name,semester,student_sid,grade,credit,base_fee\\n" + "\\n".join(c_rows) + "\\n")
    from StudentManager import read_student_from_file, read_course_from_file, get_course_rankd
    st = read_student_from_file('student_t8.csv')
    cs = read_course_from_file('course_t8.csv', st)
    fbs4 = get_course_rankd(cs)
    for i in fbs4:
        print(i)
except Exception:
    traceback.print_exc()
`;
    }
  }
  return null;
}

function normalizeOutput(text) {
  return (text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

app.post('/api/run-tests', async (req, res) => {
  const { problemId, files, tests } = req.body;
  if (!problemId || !files || !Array.isArray(tests)) {
    return res.status(400).json({ error: 'Missing problemId, files, or tests' });
  }

  const runDir = path.join(os.tmpdir(), `vpl-run-${crypto.randomUUID()}`);
  fs.mkdirSync(runDir, { recursive: true });

  try {
    for (const [filename, content] of Object.entries(files)) {
      const safeName = path.basename(filename);
      fs.writeFileSync(path.join(runDir, safeName), content || '', 'utf8');
    }

    const results = [];
    for (const tc of tests) {
      const harnessCode = buildTestHarness(problemId, tc.id);
      if (!harnessCode) {
        results.push({
          id: tc.id,
          status: 'failed',
          actualOutput: 'Test harness not found',
          durationMs: 0,
        });
        continue;
      }

      const harnessPath = path.join(runDir, `_harness_${tc.id}.py`);
      fs.writeFileSync(harnessPath, harnessCode, 'utf8');
      const execRes = await runPythonScript(runDir, harnessPath);

      const combinedOutput = [execRes.stdout, execRes.stderr].filter(Boolean).join('\n').trim();
      const normActual = normalizeOutput(combinedOutput);
      const normExpected = normalizeOutput(tc.expectedOutput);

      const hasError =
        execRes.exitCode !== 0 ||
        combinedOutput.includes('Traceback (most recent call last):') ||
        combinedOutput.includes('SyntaxError:');
      const passed = !hasError && normActual === normExpected;

      results.push({
        id: tc.id,
        status: passed ? 'passed' : hasError ? 'error' : 'failed',
        actualOutput: combinedOutput || '(No output)',
        durationMs: execRes.durationMs,
      });
    }

    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    fs.rmSync(runDir, { recursive: true, force: true });
  }
});

app.post('/api/run-code', async (req, res) => {
  const { files, entryFile } = req.body;
  if (!files || !entryFile) {
    return res.status(400).json({ error: 'Missing files or entryFile' });
  }

  const runDir = path.join(os.tmpdir(), `vpl-console-${crypto.randomUUID()}`);
  fs.mkdirSync(runDir, { recursive: true });

  try {
    for (const [filename, content] of Object.entries(files)) {
      const safeName = path.basename(filename);
      fs.writeFileSync(path.join(runDir, safeName), content || '', 'utf8');
    }
    const targetPath = path.join(runDir, path.basename(entryFile));
    const execRes = await runPythonScript(runDir, targetPath);
    res.json(execRes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    fs.rmSync(runDir, { recursive: true, force: true });
  }
});

const PORT = process.env.PORT || 3001;
const DIST_DIR = path.join(__dirname, '..', 'dist');

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api/')) {
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    }
    next();
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VPL Sandbox Backend running on http://localhost:${PORT}`);
});
