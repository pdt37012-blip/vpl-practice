let isRegistered = false;

const PYTHON_KEYWORDS = [
  { label: 'as', insertText: 'as ', detail: 'Đặt bí danh (import/with/except)' },
  { label: 'assert', insertText: 'assert ${1:condition}', detail: 'Kiểm tra điều kiện' },
  { label: 'async', insertText: 'async def ${1:func_name}(${2:args}):\n    ${3:pass}', detail: 'Hàm bất đồng bộ async' },
  { label: 'await', insertText: 'await ${1:coro}', detail: 'Chờ coroutine' },
  { label: 'break', insertText: 'break', detail: 'Thoát vòng lặp' },
  { label: 'class', insertText: 'class ${1:ClassName}:\n    def __init__(self, ${2:args}):\n        ${3:pass}', detail: 'Định nghĩa lớp' },
  { label: 'continue', insertText: 'continue', detail: 'Bỏ qua lượt lặp hiện tại' },
  { label: 'def', insertText: 'def ${1:func_name}(${2:args}):\n    ${3:pass}', detail: 'Định nghĩa hàm' },
  { label: 'del', insertText: 'del ${1:obj}', detail: 'Xóa biến / phần tử' },
  { label: 'elif', insertText: 'elif ${1:condition}:\n    ${2:pass}', detail: 'Nhánh điều kiện elif' },
  { label: 'else', insertText: 'else:\n    ${1:pass}', detail: 'Nhánh else' },
  { label: 'except', insertText: 'except ${1:Exception} as ${2:e}:\n    ${3:pass}', detail: 'Bắt ngoại lệ except' },
  { label: 'False', insertText: 'False', detail: 'bool' },
  { label: 'finally', insertText: 'finally:\n    ${1:pass}', detail: 'Khối finally' },
  { label: 'for', insertText: 'for ${1:item} in ${2:iterable}:\n    ${3:pass}', detail: 'Vòng lặp for' },
  { label: 'from', insertText: 'from ${1:module} import ${2:name}', detail: 'Import từ module' },
  { label: 'global', insertText: 'global ${1:var}', detail: 'Biến toàn cục' },
  { label: 'if', insertText: 'if ${1:condition}:\n    ${2:pass}', detail: 'Câu lệnh điều kiện if' },
  { label: 'import', insertText: 'import ${1:module}', detail: 'Import module' },
  { label: 'in', insertText: 'in', detail: 'Kiểm tra thành viên' },
  { label: 'is', insertText: 'is', detail: 'So sánh định danh' },
  { label: 'lambda', insertText: 'lambda ${1:x}: ${2:x}', detail: 'Hàm ẩn danh lambda' },
  { label: 'None', insertText: 'None', detail: 'NoneType' },
  { label: 'nonlocal', insertText: 'nonlocal ${1:var}', detail: 'Biến nonlocal' },
  { label: 'not', insertText: 'not', detail: 'Toán tử logic NOT' },
  { label: 'or', insertText: 'or', detail: 'Toán tử logic OR' },
  { label: 'and', insertText: 'and', detail: 'Toán tử logic AND' },
  { label: 'pass', insertText: 'pass', detail: 'Câu lệnh rỗng' },
  { label: 'raise', insertText: 'raise ${1:ValueError}(${2:"message"})', detail: 'Ném ngoại lệ' },
  { label: 'return', insertText: 'return ${1:value}', detail: 'Trả về giá trị' },
  { label: 'True', insertText: 'True', detail: 'bool' },
  { label: 'try', insertText: 'try:\n    ${1:pass}\nexcept ${2:Exception} as ${3:e}:\n    ${4:pass}', detail: 'Bắt ngoại lệ try/except' },
  { label: 'while', insertText: 'while ${1:condition}:\n    ${2:pass}', detail: 'Vòng lặp while' },
  { label: 'with', insertText: 'with ${1:expr} as ${2:var}:\n    ${3:pass}', detail: 'Context manager with' },
  { label: 'with open', insertText: "with open(${1:file_name}, '${2:r}', encoding='utf-8') as ${3:f}:\n    ${4:lines = f.read().splitlines()}", detail: 'Mở file với UTF-8' },
  { label: 'yield', insertText: 'yield ${1:value}', detail: 'Generator yield' },
];

const PYTHON_BUILTINS = [
  ['abs', 'abs(${1:x})', 'abs(x)', 'Giá trị tuyệt đối'],
  ['all', 'all(${1:iterable})', 'all(iterable) -> bool', 'True nếu mọi phần tử đều đúng'],
  ['any', 'any(${1:iterable})', 'any(iterable) -> bool', 'True nếu có ít nhất 1 phần tử đúng'],
  ['ascii', 'ascii(${1:obj})', 'ascii(obj) -> str', 'Biểu diễn chuỗi ASCII'],
  ['bin', 'bin(${1:x})', 'bin(x) -> str', 'Chuỗi nhị phân'],
  ['bool', 'bool(${1:x})', 'bool(x) -> bool', 'Ép kiểu boolean'],
  ['breakpoint', 'breakpoint()', 'breakpoint()', 'Mở debugger'],
  ['bytearray', 'bytearray(${1:source})', 'bytearray([source])', 'Mảng byte có thể sửa đổi'],
  ['bytes', 'bytes(${1:source})', 'bytes([source])', 'Chuỗi byte bất biến'],
  ['callable', 'callable(${1:obj})', 'callable(obj) -> bool', 'Kiểm tra có thể gọi như hàm'],
  ['chr', 'chr(${1:code})', 'chr(i) -> str', 'Ký tự từ mã Unicode'],
  ['classmethod', 'classmethod', '@classmethod', 'Decorator phương thức lớp'],
  ['compile', 'compile(${1:source}, ${2:filename}, ${3:"exec"})', 'compile(source, filename, mode)', 'Biên dịch mã nguồn'],
  ['complex', 'complex(${1:real}, ${2:imag})', 'complex(real, imag)', 'Số phức'],
  ['delattr', 'delattr(${1:obj}, ${2:name})', 'delattr(obj, name)', 'Xóa thuộc tính'],
  ['dict', 'dict(${1})', 'dict(**kwargs)', 'Tạo từ điển'],
  ['dir', 'dir(${1:obj})', 'dir(obj) -> list[str]', 'Liệt kê thuộc tính'],
  ['divmod', 'divmod(${1:a}, ${2:b})', 'divmod(a, b) -> (q, r)', 'Thương và số dư'],
  ['enumerate', 'enumerate(${1:iterable})', 'enumerate(iterable, start=0)', 'Lặp kèm chỉ số'],
  ['eval', 'eval(${1:expr})', 'eval(expression)', 'Tính giá trị biểu thức'],
  ['exec', 'exec(${1:code})', 'exec(object)', 'Thực thi mã Python'],
  ['filter', 'filter(${1:func}, ${2:iterable})', 'filter(function, iterable)', 'Lọc phần tử'],
  ['float', 'float(${1:x})', 'float(x) -> float', 'Chuyển sang số thực'],
  ['format', 'format(${1:value}, ${2:spec})', 'format(value, format_spec)', 'Định dạng giá trị'],
  ['frozenset', 'frozenset(${1:iterable})', 'frozenset(iterable)', 'Tập hợp bất biến'],
  ['getattr', 'getattr(${1:obj}, ${2:name})', 'getattr(obj, name[, default])', 'Lấy thuộc tính'],
  ['globals', 'globals()', 'globals() -> dict', 'Bảng biến toàn cục'],
  ['hasattr', 'hasattr(${1:obj}, ${2:name})', 'hasattr(obj, name) -> bool', 'Kiểm tra thuộc tính'],
  ['hash', 'hash(${1:obj})', 'hash(obj) -> int', 'Giá trị băm'],
  ['help', 'help(${1:obj})', 'help([object])', 'Xem tài liệu hướng dẫn'],
  ['hex', 'hex(${1:x})', 'hex(x) -> str', 'Chuỗi thập lục phân'],
  ['id', 'id(${1:obj})', 'id(obj) -> int', 'Định danh đối tượng'],
  ['input', 'input(${1:prompt})', 'input(prompt="") -> str', 'Đọc chuỗi từ stdin'],
  ['int', 'int(${1:x})', 'int(x[, base]) -> int', 'Chuyển sang số nguyên'],
  ['isinstance', 'isinstance(${1:obj}, ${2:cls})', 'isinstance(obj, class_or_tuple) -> bool', 'Kiểm tra kiểu dữ liệu'],
  ['issubclass', 'issubclass(${1:cls}, ${2:base})', 'issubclass(cls, base) -> bool', 'Kiểm tra kế thừa'],
  ['iter', 'iter(${1:obj})', 'iter(iterable)', 'Tạo iterator'],
  ['len', 'len(${1:obj})', 'len(obj) -> int', 'Độ dài đối tượng'],
  ['list', 'list(${1:iterable})', 'list(iterable) -> list', 'Tạo danh sách'],
  ['locals', 'locals()', 'locals() -> dict', 'Bảng biến cục bộ'],
  ['map', 'map(${1:func}, ${2:iterable})', 'map(func, *iterables)', 'Ánh xạ hàm lên iterable'],
  ['max', 'max(${1:iterable})', 'max(iterable, *[, key, default])', 'Giá trị lớn nhất'],
  ['memoryview', 'memoryview(${1:obj})', 'memoryview(obj)', 'Tạo memory view'],
  ['min', 'min(${1:iterable})', 'min(iterable, *[, key, default])', 'Giá trị nhỏ nhất'],
  ['next', 'next(${1:iterator})', 'next(iterator[, default])', 'Phần tử tiếp theo'],
  ['object', 'object', 'class object', 'Lớp cơ sở của mọi đối tượng'],
  ['oct', 'oct(${1:x})', 'oct(x) -> str', 'Chuỗi bát phân'],
  ['open', "open(${1:file}, '${2:r}', encoding='utf-8')", 'open(file, mode="r", encoding=None)', 'Mở tệp'],
  ['ord', 'ord(${1:char})', 'ord(c) -> int', 'Mã Unicode của ký tự'],
  ['pow', 'pow(${1:base}, ${2:exp})', 'pow(base, exp[, mod])', 'Lũy thừa'],
  ['print', 'print(${1:value})', 'print(*values, sep=" ", end="\\n")', 'In ra màn hình'],
  ['property', 'property', '@property', 'Decorator thuộc tính'],
  ['range', 'range(${1:start}, ${2:stop})', 'range(start, stop[, step])', 'Dãy số nguyên'],
  ['repr', 'repr(${1:obj})', 'repr(obj) -> str', 'Biểu diễn chuỗi chính thức'],
  ['reversed', 'reversed(${1:seq})', 'reversed(sequence)', 'Đảo ngược thứ tự'],
  ['round', 'round(${1:number}, ${2:2})', 'round(number[, ndigits])', 'Làm tròn số'],
  ['set', 'set(${1:iterable})', 'set(iterable) -> set', 'Tạo tập hợp'],
  ['setattr', 'setattr(${1:obj}, ${2:name}, ${3:value})', 'setattr(obj, name, value)', 'Gán thuộc tính'],
  ['slice', 'slice(${1:start}, ${2:stop})', 'slice(start, stop[, step])', 'Đối tượng cắt lát'],
  ['sorted', 'sorted(${1:iterable}, key=${2:lambda x: x})', 'sorted(iterable, key=None, reverse=False)', 'Sắp xếp trả về list mới'],
  ['staticmethod', 'staticmethod', '@staticmethod', 'Decorator phương thức tĩnh'],
  ['str', 'str(${1:obj})', 'str(object="") -> str', 'Chuyển sang chuỗi'],
  ['sum', 'sum(${1:iterable})', 'sum(iterable, start=0)', 'Tổng các phần tử'],
  ['super', 'super()', 'super() -> proxy', 'Tham chiếu lớp cha'],
  ['tuple', 'tuple(${1:iterable})', 'tuple(iterable) -> tuple', 'Tạo tuple'],
  ['type', 'type(${1:obj})', 'type(object) -> type', 'Kiểm tra kiểu của đối tượng'],
  ['vars', 'vars(${1:obj})', 'vars([object]) -> dict', 'Từ điển __dict__ của đối tượng'],
  ['zip', 'zip(${1:iter1}, ${2:iter2})', 'zip(*iterables)', 'Ghép cặp các iterable'],
];

const TYPING_AND_EXCEPTIONS = [
  ['List', 'List[${1:str}]', 'typing.List', 'Kiểu danh sách'],
  ['Tuple', 'Tuple[${1:str}, ${2:str}]', 'typing.Tuple', 'Kiểu bộ'],
  ['Dict', 'Dict[${1:str}, ${2:List[str]}]', 'typing.Dict', 'Kiểu từ điển'],
  ['Set', 'Set[${1:str}]', 'typing.Set', 'Kiểu tập hợp'],
  ['Optional', 'Optional[${1:T}]', 'typing.Optional', 'Kiểu tùy chọn hoặc None'],
  ['Any', 'Any', 'typing.Any', 'Kiểu bất kỳ'],
  ['Union', 'Union[${1:int}, ${2:float}]', 'typing.Union', 'Hợp các kiểu'],
  ['Callable', 'Callable[[${1:Args}], ${2:Ret}]', 'typing.Callable', 'Kiểu hàm'],
  ['Exception', 'Exception', 'class Exception', 'Lớp ngoại lệ cơ sở'],
  ['ValueError', 'ValueError', 'class ValueError', 'Ngoại lệ giá trị không hợp lệ'],
  ['TypeError', 'TypeError', 'class TypeError', 'Ngoại lệ kiểu dữ liệu'],
  ['KeyError', 'KeyError', 'class KeyError', 'Ngoại lệ không tìm thấy key'],
  ['IndexError', 'IndexError', 'class IndexError', 'Ngoại lệ chỉ số vượt biên'],
  ['FileNotFoundError', 'FileNotFoundError', 'class FileNotFoundError', 'Không tìm thấy file'],
  ['ZeroDivisionError', 'ZeroDivisionError', 'class ZeroDivisionError', 'Lỗi chia cho 0'],
];

const DOT_METHODS = [
  // String methods (complete Python str API)
  ['capitalize', 'capitalize()', 'str.capitalize() -> str'],
  ['casefold', 'casefold()', 'str.casefold() -> str'],
  ['center', 'center(${1:width})', 'str.center(width[, fillchar]) -> str'],
  ['count', 'count(${1:sub})', 'str/list/tuple.count(sub) -> int'],
  ['encode', "encode('${1:utf-8}')", 'str.encode(encoding="utf-8") -> bytes'],
  ['endswith', 'endswith(${1:suffix})', 'str.endswith(suffix) -> bool'],
  ['expandtabs', 'expandtabs(${1:tabsize})', 'str.expandtabs(tabsize=8) -> str'],
  ['find', 'find(${1:sub})', 'str.find(sub[, start[, end]]) -> int'],
  ['format', 'format(${1:args})', 'str.format(*args, **kwargs) -> str'],
  ['format_map', 'format_map(${1:mapping})', 'str.format_map(mapping) -> str'],
  ['index', 'index(${1:sub})', 'str/list/tuple.index(x) -> int'],
  ['isalnum', 'isalnum()', 'str.isalnum() -> bool'],
  ['isalpha', 'isalpha()', 'str.isalpha() -> bool'],
  ['isascii', 'isascii()', 'str.isascii() -> bool'],
  ['isdecimal', 'isdecimal()', 'str.isdecimal() -> bool'],
  ['isdigit', 'isdigit()', 'str.isdigit() -> bool'],
  ['isidentifier', 'isidentifier()', 'str.isidentifier() -> bool'],
  ['islower', 'islower()', 'str.islower() -> bool'],
  ['isnumeric', 'isnumeric()', 'str.isnumeric() -> bool'],
  ['isprintable', 'isprintable()', 'str.isprintable() -> bool'],
  ['isspace', 'isspace()', 'str.isspace() -> bool'],
  ['istitle', 'istitle()', 'str.istitle() -> bool'],
  ['isupper', 'isupper()', 'str.isupper() -> bool'],
  ['join', 'join(${1:iterable})', 'str.join(iterable) -> str'],
  ['ljust', 'ljust(${1:width})', 'str.ljust(width[, fillchar]) -> str'],
  ['lower', 'lower()', 'str.lower() -> str'],
  ['lstrip', 'lstrip(${1})', 'str.lstrip([chars]) -> str'],
  ['maketrans', 'maketrans(${1:x}, ${2:y})', 'str.maketrans(x[, y[, z]]) -> dict'],
  ['partition', 'partition(${1:sep})', 'str.partition(sep) -> (head, sep, tail)'],
  ['removeprefix', 'removeprefix(${1:prefix})', 'str.removeprefix(prefix) -> str'],
  ['removesuffix', 'removesuffix(${1:suffix})', 'str.removesuffix(suffix) -> str'],
  ['replace', 'replace(${1:old}, ${2:new})', 'str.replace(old, new[, count]) -> str'],
  ['rfind', 'rfind(${1:sub})', 'str.rfind(sub[, start[, end]]) -> int'],
  ['rindex', 'rindex(${1:sub})', 'str.rindex(sub[, start[, end]]) -> int'],
  ['rjust', 'rjust(${1:width})', 'str.rjust(width[, fillchar]) -> str'],
  ['rpartition', 'rpartition(${1:sep})', 'str.rpartition(sep) -> (head, sep, tail)'],
  ['rsplit', 'rsplit(${1:sep}, ${2:1})', 'str.rsplit(sep=None, maxsplit=-1) -> list[str]'],
  ['rstrip', 'rstrip(${1})', 'str.rstrip([chars]) -> str'],
  ['split', 'split(${1:sep})', 'str.split(sep=None, maxsplit=-1) -> list[str]'],
  ['splitlines', 'splitlines()', 'str.splitlines([keepends]) -> list[str]'],
  ['startswith', 'startswith(${1:prefix})', 'str.startswith(prefix) -> bool'],
  ['strip', 'strip(${1})', 'str.strip([chars]) -> str'],
  ['swapcase', 'swapcase()', 'str.swapcase() -> str'],
  ['title', 'title()', 'str.title() -> str'],
  ['translate', 'translate(${1:table})', 'str.translate(table) -> str'],
  ['upper', 'upper()', 'str.upper() -> str'],
  ['zfill', 'zfill(${1:width})', 'str.zfill(width) -> str'],

  // List methods
  ['append', 'append(${1:item})', 'list.append(object)'],
  ['clear', 'clear()', 'list/dict/set.clear()'],
  ['copy', 'copy()', 'list/dict/set/ndarray.copy()'],
  ['extend', 'extend(${1:iterable})', 'list.extend(iterable)'],
  ['insert', 'insert(${1:index}, ${2:obj})', 'list.insert(index, object)'],
  ['pop', 'pop(${1})', 'list/dict/set.pop(...)'],
  ['remove', 'remove(${1:value})', 'list/set.remove(value)'],
  ['reverse', 'reverse()', 'list.reverse()'],
  ['sort', 'sort(key=${1:lambda x: x})', 'list.sort(key=None, reverse=False)'],

  // Dict methods
  ['fromkeys', 'fromkeys(${1:iterable}, ${2:None})', 'dict.fromkeys(iterable, value=None)'],
  ['get', 'get(${1:key}, ${2:default})', 'dict.get(key, default=None)'],
  ['items', 'items()', 'dict.items()'],
  ['keys', 'keys()', 'dict.keys()'],
  ['popitem', 'popitem()', 'dict.popitem()'],
  ['setdefault', 'setdefault(${1:key}, ${2:[]})', 'dict.setdefault(key, default=None)'],
  ['update', 'update(${1:other})', 'dict/set.update(other)'],
  ['values', 'values()', 'dict.values()'],

  // Set methods
  ['add', 'add(${1:elem})', 'set.add(elem)'],
  ['difference', 'difference(${1:other})', 'set.difference(*others)'],
  ['difference_update', 'difference_update(${1:other})', 'set.difference_update(*others)'],
  ['discard', 'discard(${1:elem})', 'set.discard(elem)'],
  ['intersection', 'intersection(${1:other})', 'set.intersection(*others)'],
  ['intersection_update', 'intersection_update(${1:other})', 'set.intersection_update(*others)'],
  ['isdisjoint', 'isdisjoint(${1:other})', 'set.isdisjoint(other) -> bool'],
  ['issubset', 'issubset(${1:other})', 'set.issubset(other) -> bool'],
  ['issuperset', 'issuperset(${1:other})', 'set.issuperset(other) -> bool'],
  ['symmetric_difference', 'symmetric_difference(${1:other})', 'set.symmetric_difference(other)'],
  ['symmetric_difference_update', 'symmetric_difference_update(${1:other})', 'set.symmetric_difference_update(other)'],
  ['union', 'union(${1:other})', 'set.union(*others)'],

  // File IO methods
  ['read', 'read()', 'file.read(size=-1) -> str'],
  ['readline', 'readline()', 'file.readline(size=-1) -> str'],
  ['readlines', 'readlines()', 'file.readlines(hint=-1) -> list[str]'],
  ['write', 'write(${1:text})', 'file.write(s) -> int'],
  ['writelines', 'writelines(${1:lines})', 'file.writelines(lines)'],
  ['flush', 'flush()', 'file.flush()'],
  ['seek', 'seek(${1:offset})', 'file.seek(offset[, whence])'],
  ['tell', 'tell()', 'file.tell() -> int'],
  ['truncate', 'truncate(${1:size})', 'file.truncate([size])'],
  ['readable', 'readable()', 'file.readable() -> bool'],
  ['writable', 'writable()', 'file.writable() -> bool'],
  ['closed', 'closed', 'file.closed: bool'],
  ['close', 'close()', 'file.close()'],

  // Student & Course domain attributes/methods
  ['sid', 'sid', 'Student.sid: str'],
  ['name', 'name', 'Student/Course.name: str'],
  ['bday', 'bday', 'Student.bday: int'],
  ['total_credit', 'total_credit', 'Student.total_credit: int'],
  ['get_gpa', 'get_gpa()', 'Student.get_gpa() -> float'],
  ['set_gpa', 'set_gpa(${1:gpa})', 'Student.set_gpa(gpa)'],
  ['get_faculty', 'get_faculty()', 'Student.get_faculty() -> str'],
  ['set_faculty', 'set_faculty()', 'Student.set_faculty()'],
  ['update_gpa', 'update_gpa(${1:course})', 'Student.update_gpa(course)'],
  ['cid', 'cid', 'Course.cid: str'],
  ['semester', 'semester', 'Course.semester: int'],
  ['student', 'student', 'Course.student: Student'],
  ['grade', 'grade', 'Course.grade: float'],
  ['credit', 'credit', 'Course.credit: int'],
  ['base_fee', 'base_fee', 'Course.base_fee: float'],
  ['get_fee', 'get_fee()', 'Course.get_fee() -> float'],
  ['get_course_fee', 'get_course_fee()', 'Course.get_course_fee() -> float'],
  ['set_course_fee', 'set_course_fee(${1:fee})', 'Course.set_course_fee(fee)'],
  ['get_department', 'get_department()', 'Course.get_department() -> str'],
  ['set_department', 'set_department()', 'Course.set_department()'],
];

const NUMPY_ITEMS = [
  ['array', 'array(${1:obj})', 'np.array(object, dtype=None)'],
  ['asarray', 'asarray(${1:obj})', 'np.asarray(a, dtype=None)'],
  ['ndarray', 'ndarray', 'np.ndarray'],
  ['zeros', 'zeros(${1:shape})', 'np.zeros(shape, dtype=float)'],
  ['ones', 'ones(${1:shape})', 'np.ones(shape, dtype=float)'],
  ['full', 'full(${1:shape}, ${2:fill_value})', 'np.full(shape, fill_value)'],
  ['empty', 'empty(${1:shape})', 'np.empty(shape, dtype=float)'],
  ['eye', 'eye(${1:n})', 'np.eye(N, M=None)'],
  ['identity', 'identity(${1:n})', 'np.identity(n)'],
  ['arange', 'arange(${1:start}, ${2:stop})', 'np.arange([start, ]stop, [step])'],
  ['linspace', 'linspace(${1:start}, ${2:stop}, ${3:num})', 'np.linspace(start, stop, num=50)'],
  ['reshape', 'reshape(${1:shape})', 'np.reshape(a, newshape)'],
  ['transpose', 'transpose()', 'ndarray.transpose()'],
  ['T', 'T', 'ndarray.T (chuyển vị)'],
  ['flatten', 'flatten()', 'ndarray.flatten()'],
  ['ravel', 'ravel()', 'ndarray.ravel()'],
  ['astype', 'astype(${1:int})', 'ndarray.astype(dtype)'],
  ['clip', 'clip(${1:a}, ${2:0}, ${3:255})', 'np.clip(a, a_min, a_max)'],
  ['floor', 'floor(${1:x})', 'np.floor(x)'],
  ['ceil', 'ceil(${1:x})', 'np.ceil(x)'],
  ['trunc', 'trunc(${1:x})', 'np.trunc(x)'],
  ['rint', 'rint(${1:x})', 'np.rint(x)'],
  ['round', 'round(${1:x})', 'np.round(a, decimals=0)'],
  ['abs', 'abs(${1:x})', 'np.abs(x)'],
  ['sqrt', 'sqrt(${1:x})', 'np.sqrt(x)'],
  ['sum', 'sum(${1:x})', 'np.sum(a, axis=None)'],
  ['prod', 'prod(${1:x})', 'np.prod(a, axis=None)'],
  ['cumsum', 'cumsum(${1:x})', 'np.cumsum(a, axis=None)'],
  ['mean', 'mean(${1:x})', 'np.mean(a, axis=None)'],
  ['median', 'median(${1:x})', 'np.median(a, axis=None)'],
  ['std', 'std(${1:x})', 'np.std(a, axis=None)'],
  ['var', 'var(${1:x})', 'np.var(a, axis=None)'],
  ['min', 'min(${1:x})', 'np.min(a, axis=None)'],
  ['max', 'max(${1:x})', 'np.max(a, axis=None)'],
  ['argmin', 'argmin(${1:x})', 'np.argmin(a, axis=None)'],
  ['argmax', 'argmax(${1:x})', 'np.argmax(a, axis=None)'],
  ['argsort', 'argsort(${1:x})', 'np.argsort(a, axis=-1)'],
  ['all', 'all(${1:x})', 'np.all(a, axis=None)'],
  ['any', 'any(${1:x})', 'np.any(a, axis=None)'],
  ['isnan', 'isnan(${1:x})', 'np.isnan(x)'],
  ['isinf', 'isinf(${1:x})', 'np.isinf(x)'],
  ['where', 'where(${1:cond}, ${2:x}, ${3:y})', 'np.where(condition, x, y)'],
  ['unique', 'unique(${1:x})', 'np.unique(ar)'],
  ['concatenate', 'concatenate((${1:a}, ${2:b}))', 'np.concatenate((a1, a2, ...))'],
  ['stack', 'stack((${1:a}, ${2:b}))', 'np.stack(arrays, axis=0)'],
  ['vstack', 'vstack((${1:a}, ${2:b}))', 'np.vstack(tup)'],
  ['hstack', 'hstack((${1:a}, ${2:b}))', 'np.hstack(tup)'],
  ['dot', 'dot(${1:a}, ${2:b})', 'np.dot(a, b)'],
  ['matmul', 'matmul(${1:a}, ${2:b})', 'np.matmul(x1, x2)'],
  ['tolist', 'tolist()', 'ndarray.tolist() -> list'],
  ['ndim', 'ndim', 'ndarray.ndim: int'],
  ['shape', 'shape', 'ndarray.shape: tuple'],
  ['size', 'size', 'ndarray.size: int'],
  ['dtype', 'dtype', 'ndarray.dtype'],
  ['float32', 'float32', 'np.float32'],
  ['float64', 'float64', 'np.float64'],
  ['int32', 'int32', 'np.int32'],
  ['int64', 'int64', 'np.int64'],
  ['uint8', 'uint8', 'np.uint8'],
  ['bool_', 'bool_', 'np.bool_'],
];

const PANDAS_ITEMS = [
  ['read_csv', 'read_csv(${1:file_name})', 'pd.read_csv(filepath_or_buffer, ...) -> DataFrame'],
  ['read_excel', 'read_excel(${1:file_name})', 'pd.read_excel(io, ...) -> DataFrame'],
  ['read_json', 'read_json(${1:file_name})', 'pd.read_json(path_or_buf, ...) -> DataFrame'],
  ['DataFrame', 'DataFrame(${1:data})', 'pd.DataFrame(data=None, columns=None)'],
  ['Series', 'Series(${1:data})', 'pd.Series(data=None, index=None)'],
  ['concat', 'concat([${1:df1}, ${2:df2}])', 'pd.concat(objs, axis=0, ignore_index=False)'],
  ['merge', 'merge(${1:left}, ${2:right}, on=${3:"key"})', 'pd.merge(left, right, how="inner", on=None)'],
  ['to_numeric', 'to_numeric(${1:s})', 'pd.to_numeric(arg, errors="raise")'],
  ['to_datetime', 'to_datetime(${1:s})', 'pd.to_datetime(arg, format=None)'],
  ['isna', 'isna(${1:obj})', 'pd.isna(obj)'],
  ['isnull', 'isnull(${1:obj})', 'pd.isnull(obj)'],
  ['notna', 'notna(${1:obj})', 'pd.notna(obj)'],
  ['notnull', 'notnull(${1:obj})', 'pd.notnull(obj)'],
  ['pivot_table', 'pivot_table(${1:df}, values=${2:"val"}, index=${3:"idx"})', 'pd.pivot_table(...)'],
  ['crosstab', 'crosstab(${1:index}, ${2:columns})', 'pd.crosstab(index, columns)'],
  ['cut', 'cut(${1:x}, bins=${2:bins})', 'pd.cut(x, bins)'],
  ['qcut', 'qcut(${1:x}, q=${2:4})', 'pd.qcut(x, q)'],
  ['unique', 'unique(${1:values})', 'pd.unique(values)'],
  ['value_counts', 'value_counts(${1:values})', 'pd.value_counts(values)'],
  ['NA', 'NA', 'pd.NA'],
  ['NaT', 'NaT', 'pd.NaT'],
];

const PANDAS_DF_METHODS = [
  ['head', 'head(${1:5})', 'df.head(n=5)'],
  ['tail', 'tail(${1:5})', 'df.tail(n=5)'],
  ['info', 'info()', 'df.info()'],
  ['describe', 'describe()', 'df.describe()'],
  ['columns', 'columns', 'df.columns: Index'],
  ['dtypes', 'dtypes', 'df.dtypes: Series'],
  ['values', 'values', 'df.values: ndarray'],
  ['to_numpy', 'to_numpy()', 'df/Series.to_numpy() -> ndarray'],
  ['to_dict', 'to_dict(orient=${1:"records"})', 'df.to_dict(orient="dict")'],
  ['to_list', 'to_list()', 'Series.to_list() -> list'],
  ['to_csv', 'to_csv(${1:path}, index=False)', 'df.to_csv(path_or_buf, index=True)'],
  ['iterrows', 'iterrows()', 'df.iterrows() -> (index, Series)'],
  ['itertuples', 'itertuples(index=False)', 'df.itertuples(index=True, name="Pandas")'],
  ['loc', 'loc[${1:row}, ${2:col}]', 'df.loc[row_indexer, col_indexer]'],
  ['iloc', 'iloc[${1:row}, ${2:col}]', 'df.iloc[row_idx, col_idx]'],
  ['at', 'at[${1:row}, ${2:col}]', 'df.at[row_label, col_label]'],
  ['iat', 'iat[${1:row}, ${2:col}]', 'df.iat[row_idx, col_idx]'],
  ['groupby', 'groupby(${1:"col"})', 'df.groupby(by, ...)'],
  ['sort_values', 'sort_values(by=${1:"col"}, ascending=${2:True})', 'df.sort_values(by, ascending=True)'],
  ['sort_index', 'sort_index(ascending=${1:True})', 'df.sort_index(ascending=True)'],
  ['reset_index', 'reset_index(drop=${1:True})', 'df.reset_index(drop=False)'],
  ['set_index', 'set_index(${1:"col"})', 'df.set_index(keys)'],
  ['rename', 'rename(columns={${1:"old"}: ${2:"new"}})', 'df.rename(columns=...)'],
  ['drop', 'drop(columns=[${1:"col"}])', 'df.drop(labels=None, axis=0, columns=None)'],
  ['drop_duplicates', 'drop_duplicates()', 'df.drop_duplicates(subset=None, keep="first")'],
  ['dropna', 'dropna()', 'df.dropna(axis=0, how="any")'],
  ['fillna', 'fillna(${1:0})', 'df.fillna(value)'],
  ['isna', 'isna()', 'df/Series.isna() -> bool'],
  ['isnull', 'isnull()', 'df/Series.isnull() -> bool'],
  ['notna', 'notna()', 'df/Series.notna() -> bool'],
  ['notnull', 'notnull()', 'df/Series.notnull() -> bool'],
  ['isin', 'isin(${1:values})', 'df/Series.isin(values)'],
  ['apply', 'apply(${1:func})', 'df/Series.apply(func, axis=0)'],
  ['agg', 'agg(${1:"mean"})', 'df/GroupBy.agg(func)'],
  ['aggregate', 'aggregate(${1:func})', 'df/GroupBy.aggregate(func)'],
  ['transform', 'transform(${1:func})', 'df/GroupBy.transform(func)'],
  ['merge', 'merge(${1:other}, on=${2:"key"})', 'df.merge(right, how="inner", on=None)'],
  ['query', 'query(${1:"expr"})', 'df.query(expr)'],
  ['value_counts', 'value_counts()', 'Series.value_counts(normalize=False)'],
  ['nunique', 'nunique()', 'df/Series.nunique()'],
  ['nlargest', 'nlargest(${1:10}, ${2:"col"})', 'df.nlargest(n, columns)'],
  ['nsmallest', 'nsmallest(${1:10}, ${2:"col"})', 'df.nsmallest(n, columns)'],
  ['idxmax', 'idxmax()', 'df/Series.idxmax()'],
  ['idxmin', 'idxmin()', 'df/Series.idxmin()'],
  ['empty', 'empty', 'df/Series.empty: bool'],
];

const MODULE_METHODS = {
  re: [
    ['match', 'match(${1:pattern}, ${2:string})', 're.match(pattern, string)'],
    ['fullmatch', 'fullmatch(${1:pattern}, ${2:string})', 're.fullmatch(pattern, string)'],
    ['search', 'search(${1:pattern}, ${2:string})', 're.search(pattern, string)'],
    ['findall', 'findall(${1:pattern}, ${2:string})', 're.findall(pattern, string)'],
    ['finditer', 'finditer(${1:pattern}, ${2:string})', 're.finditer(pattern, string)'],
    ['sub', 'sub(${1:pattern}, ${2:repl}, ${3:string})', 're.sub(pattern, repl, string)'],
    ['split', 'split(${1:pattern}, ${2:string})', 're.split(pattern, string)'],
    ['compile', 'compile(${1:pattern})', 're.compile(pattern)'],
  ],
  datetime: [
    ['strptime', 'strptime(${1:date_string}, "${2:%d/%m/%Y %H/%M/%S}")', 'datetime.strptime(date_string, format)'],
    ['strftime', 'strftime("${1:%d/%m/%Y}")', 'datetime.strftime(format)'],
    ['now', 'now()', 'datetime.now()'],
    ['date', 'date(${1:year}, ${2:month}, ${3:day})', 'datetime.date(year, month, day)'],
    ['time', 'time(${1:hour}, ${2:minute}, ${3:second})', 'datetime.time(hour, minute, second)'],
    ['timedelta', 'timedelta(days=${1:1})', 'datetime.timedelta(...)'],
  ],
  math: [
    ['floor', 'floor(${1:x})', 'math.floor(x) -> int'],
    ['ceil', 'ceil(${1:x})', 'math.ceil(x) -> int'],
    ['sqrt', 'sqrt(${1:x})', 'math.sqrt(x) -> float'],
    ['pow', 'pow(${1:x}, ${2:y})', 'math.pow(x, y) -> float'],
    ['fabs', 'fabs(${1:x})', 'math.fabs(x) -> float'],
    ['factorial', 'factorial(${1:n})', 'math.factorial(n) -> int'],
    ['gcd', 'gcd(${1:a}, ${2:b})', 'math.gcd(*integers) -> int'],
    ['lcm', 'lcm(${1:a}, ${2:b})', 'math.lcm(*integers) -> int'],
    ['log', 'log(${1:x})', 'math.log(x[, base]) -> float'],
    ['log10', 'log10(${1:x})', 'math.log10(x) -> float'],
    ['exp', 'exp(${1:x})', 'math.exp(x) -> float'],
    ['sin', 'sin(${1:x})', 'math.sin(x) -> float'],
    ['cos', 'cos(${1:x})', 'math.cos(x) -> float'],
    ['tan', 'tan(${1:x})', 'math.tan(x) -> float'],
    ['isnan', 'isnan(${1:x})', 'math.isnan(x) -> bool'],
    ['isinf', 'isinf(${1:x})', 'math.isinf(x) -> bool'],
    ['pi', 'pi', 'math.pi: float'],
    ['e', 'e', 'math.e: float'],
    ['inf', 'inf', 'math.inf: float'],
  ],
  csv: [
    ['reader', 'reader(${1:f})', 'csv.reader(csvfile)'],
    ['writer', 'writer(${1:f})', 'csv.writer(csvfile)'],
    ['DictReader', 'DictReader(${1:f})', 'csv.DictReader(f)'],
    ['DictWriter', 'DictWriter(${1:f}, fieldnames=${2:fields})', 'csv.DictWriter(f, fieldnames)'],
  ],
  os: [
    ['path', 'path', 'os.path'],
    ['listdir', 'listdir(${1:"."})', 'os.listdir(path=".")'],
    ['getcwd', 'getcwd()', 'os.getcwd() -> str'],
    ['makedirs', 'makedirs(${1:path}, exist_ok=True)', 'os.makedirs(name, exist_ok=False)'],
    ['remove', 'remove(${1:path})', 'os.remove(path)'],
    ['rename', 'rename(${1:src}, ${2:dst})', 'os.rename(src, dst)'],
  ],
  json: [
    ['load', 'load(${1:f})', 'json.load(fp)'],
    ['loads', 'loads(${1:s})', 'json.loads(s)'],
    ['dump', 'dump(${1:obj}, ${2:f})', 'json.dump(obj, fp)'],
    ['dumps', 'dumps(${1:obj})', 'json.dumps(obj) -> str'],
  ],
  collections: [
    ['defaultdict', 'defaultdict(${1:list})', 'collections.defaultdict(default_factory)'],
    ['Counter', 'Counter(${1:iterable})', 'collections.Counter(iterable)'],
    ['deque', 'deque(${1:iterable})', 'collections.deque(iterable)'],
  ],
};

function stripCommentsAndDocstrings(code) {
  return code
    .replace(/"""[\s\S]*?"""/g, ' ')
    .replace(/'''[\s\S]*?'''/g, ' ')
    .replace(/#[^\n]*/g, ' ');
}

function isInsideCommentOrDocstring(model, position) {
  const lineText = model.getLineContent(position.lineNumber);
  const beforeCursor = lineText.slice(0, position.column - 1);

  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < beforeCursor.length; i++) {
    const ch = beforeCursor[i];
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) return true;
  }

  const textUpToCursor = model.getValueInRange({
    startLineNumber: 1,
    startColumn: 1,
    endLineNumber: position.lineNumber,
    endColumn: position.column,
  });
  const tripleDoubleCount = (textUpToCursor.match(/"""/g) || []).length;
  const tripleSingleCount = (textUpToCursor.match(/'''/g) || []).length;
  if (tripleDoubleCount % 2 === 1 || tripleSingleCount % 2 === 1) {
    return true;
  }
  return false;
}

function toMemberSuggestions(monaco, items, range) {
  const seen = new Set();
  const res = [];
  for (const [label, insertText, detail] of items) {
    if (seen.has(label)) continue;
    seen.add(label);
    res.push({
      label,
      kind: insertText.includes('(')
        ? monaco.languages.CompletionItemKind.Method
        : monaco.languages.CompletionItemKind.Property,
      insertText,
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      detail,
      range,
    });
  }
  return res;
}

export function registerPythonIntelliSense(monaco) {
  if (isRegistered) return;
  isRegistered = true;

  monaco.languages.registerCompletionItemProvider('python', {
    triggerCharacters: ['.', '_'],
    provideCompletionItems: (model, position) => {
      if (isInsideCommentOrDocstring(model, position)) {
        return { suggestions: [] };
      }

      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      });

      // Exact module/np/pd dot access (e.g., np., pd., re., datetime., math., csv., os., json., collections.)
      const simpleDotMatch = linePrefix.match(/(?:^|[^A-Za-z0-9_.\])])([A-Za-z_][A-Za-z0-9_]*)\.\w*$/);
      if (simpleDotMatch) {
        const objName = simpleDotMatch[1];
        if (objName === 'np' || objName === 'numpy') {
          return { suggestions: toMemberSuggestions(monaco, NUMPY_ITEMS, range) };
        }
        if (objName === 'pd' || objName === 'pandas') {
          return { suggestions: toMemberSuggestions(monaco, PANDAS_ITEMS, range) };
        }
        if (MODULE_METHODS[objName]) {
          return { suggestions: toMemberSuggestions(monaco, MODULE_METHODS[objName], range) };
        }
      }

      // General or chained dot access (e.g., s.strip()., parts[-1]., self.student., arr., df.)
      if (/(?:[A-Za-z0-9_)\]]|['"])\.\w*$/.test(linePrefix)) {
        return {
          suggestions: toMemberSuggestions(monaco, [...DOT_METHODS, ...PANDAS_DF_METHODS, ...NUMPY_ITEMS], range),
        };
      }

      // Extract only real code identifiers (never comments or docstrings)
      const codeOnly = stripCommentsAndDocstrings(model.getValue());
      const identMatches = new Set(codeOnly.match(/\b[A-Za-z_][A-Za-z0-9_]{1,}\b/g) || []);
      const reserved = new Set([
        ...PYTHON_KEYWORDS.map((k) => k.label),
        ...PYTHON_BUILTINS.map((b) => b[0]),
        ...TYPING_AND_EXCEPTIONS.map((t) => t[0]),
      ]);

      const localSuggestions = [];
      for (const ident of identMatches) {
        if (ident === word.word || reserved.has(ident)) continue;
        localSuggestions.push({
          label: ident,
          kind: monaco.languages.CompletionItemKind.Variable,
          insertText: ident,
          detail: 'Biến / Hàm trong code',
          range,
        });
      }

      const keywordSuggestions = PYTHON_KEYWORDS.map((kw) => ({
        label: kw.label,
        kind: monaco.languages.CompletionItemKind.Keyword,
        insertText: kw.insertText,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        detail: kw.detail,
        range,
      }));

      const builtinSuggestions = PYTHON_BUILTINS.map(([label, insertText, detail, doc]) => ({
        label,
        kind: monaco.languages.CompletionItemKind.Function,
        insertText,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        detail,
        documentation: doc,
        range,
      }));

      const typeSuggestions = TYPING_AND_EXCEPTIONS.map(([label, insertText, detail, doc]) => ({
        label,
        kind: monaco.languages.CompletionItemKind.Class,
        insertText,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        detail,
        documentation: doc,
        range,
      }));

      return {
        suggestions: [...keywordSuggestions, ...builtinSuggestions, ...typeSuggestions, ...localSuggestions],
      };
    },
  });
}
