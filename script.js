// script.js

// === ส่วนที่ 1: ฟังก์ชันสลับหน้าจอ (Page Switching) ===
const pageHome = document.getElementById('page-home');
const pageLog = document.getElementById('page-log'); 
const pageAbout = document.getElementById('page-about');
const navButtons = document.querySelectorAll('.nav-btn');

function showPage(pageId) {
    pageHome.classList.add('hidden');
    pageLog.classList.add('hidden');
    pageAbout.classList.add('hidden');
    
    if (pageId === 'home') {
        pageHome.classList.remove('hidden');
        // เมื่อกลับมาหน้าแรก ควรอัปเดตสรุปข้อมูลเสมอ
        updateHomePageSummary(); 
    } else if (pageId === 'log') {
        pageLog.classList.remove('hidden');
    } else if (pageId === 'about') {
        pageAbout.classList.remove('hidden');
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
}

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetPage = button.getAttribute('data-page');
        showPage(targetPage);
    });
});

// === ส่วนที่ 2: ฟังก์ชันกรอกและแสดงข้อมูลในตาราง + การสรุปผล ===

// รับองค์ประกอบที่จำเป็น
const submitButton = document.getElementById('submitButton');
const editButton = document.getElementById('editButton'); 
const outputMessage = document.getElementById('outputMessage');
const dataTableBody = document.querySelector('#dataTable tbody');
const workerSummaryTableBody = document.getElementById('workerSummaryTableBody'); 
// 💥 NEW: รับ tbody ของตาราง 5 อันดับ
const mostFrequentTableBody = document.getElementById('mostFrequentTableBody');

// รับค่าจากช่องกรอกข้อมูลทั้งหมด
const inputDate = document.getElementById('inputDate');
const inputPlace = document.getElementById('inputPlace');
const inputTimeStart = document.getElementById('inputTimeStart');
const inputTimeEnd = document.getElementById('inputTimeEnd');
const inputProblem = document.getElementById('inputProblem');
const inputSolution = document.getElementById('inputSolution');
const inputType = document.getElementById('inputType'); 
const inputWorker = document.getElementById('inputWorker'); 

// รายชื่อพนักงานทั้งหมดที่ใช้ในการสรุปผล
const ALL_WORKERS = ['เฟิส', 'ชิน', 'กาญ', 'ปั๊ก', 'เคิ้ล'];
// ประเภทงานทั้งหมดที่ใช้ในการสรุปผล
const ALL_TYPES = ['EM', 'EVENT', 'MEETING ROOM', 'INSTALL', 'PM', 'ETC'];


// ฟังก์ชันใหม่: จัดรูปแบบวันที่เป็น 10 ต.ค. 2568
function formatDate(dateString) {
    if (!dateString) return '';
    
    // แปลงรูปแบบ YYYY-MM-DD ให้เป็น Date object
    const date = new Date(dateString + 'T00:00:00'); 
    
    if (isNaN(date.getTime())) return dateString;

    const day = date.getDate();
    const yearTH = date.getFullYear() + 543; 
    const monthNamesTH = [
        'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 
        'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const month = monthNamesTH[date.getMonth()];
    
    return `${day} ${month} ${yearTH}`;
}

// ข้อมูลหลัก (logData) - เปลี่ยนจาก const เป็น let และเป็นแหล่งข้อมูลเดียว
let logData = [
    { date: '2025-10-25', place: 'อาคาร A', timeStart: '09:00', timeEnd: '09:15', problem: 'ระบบปรับอากาศไม่เย็นเลย', solution: 'เปลี่ยนไส้กรองอากาศ และทำความสะอาดคอยล์เย็น', type: 'EM', worker: 'เฟิส' },
    { date: '2025-10-25', place: 'อาคาร A', timeStart: '13:00', timeEnd: '14:00', problem: 'คอมพิวเตอร์บูตไม่ติด', solution: 'ตรวจสอบ Power Supply, พบสายหลวมจึงเสียบแน่น', type: 'EM', worker: 'เคิ้ล' },
    { date: '2025-10-25', place: 'อาคาร A', timeStart: '12:00', timeEnd: '12:30', problem: 'อุณหภูมิห้องไม่เสถียร', solution: 'Calibrate เซ็นเซอร์วัดอุณหภูมิ', type: 'MEETING ROOM', worker: 'เฟิส' },
    { date: '2025-10-25', place: 'อาคาร A', timeStart: '17:00', timeEnd: '17:10', problem: 'โทรศัพท์ตั้งโต๊ะไม่มีสัญญาณ', solution: 'ตรวจสอบคู่สายในตู้ MDF และรีบูตระบบ', type: 'EM', worker: 'เฟิส' },
    { date: '2025-10-25', place: 'อาคาร A', timeStart: '14:00', timeEnd: '14:20', problem: 'บานพับหน้าต่างหลวม', solution: 'ขันน็อตบานพับให้แน่น', type: 'EM', worker: 'ชิน, เคิ้ล' },
    { date: '2025-10-25', place: 'อาคาร B', timeStart: '10:30', timeEnd: '10:45', problem: 'หลอดไฟในห้องน้ำเสีย', solution: 'เปลี่ยนหลอด LED ใหม่ 1 ดวง', type: 'EM', worker: 'ชิน' },
    { date: '2025-10-25', place: 'อาคาร C', timeStart: '11:00', timeEnd: '11:30', problem: 'น้ำรั่วซึมจากเพดานเล็กน้อย', solution: 'ซ่อมรอยรั่วท่อด้านบน และทาซิลิโคนปิดรอย', type: 'EM', worker: 'กาญ, ปั๊ก' },
    { date: '2025-10-25', place: 'อาคาร D', timeStart: '14:30', timeEnd: '14:35', problem: 'ปลั๊กไฟใช้งานไม่ได้ 1 ช่อง', solution: 'เปลี่ยนเต้ารับใหม่', type: 'EM', worker: 'เฟิส, ชิน' },
    { date: '2025-10-25', place: 'อาคาร B', timeStart: '15:00', timeEnd: '15:45', problem: 'สัญญาณ Wi-Fi อ่อนมาก', solution: 'รีเซ็ตเราเตอร์และเปลี่ยนช่องสัญญาณ (Channel)', type: 'EVENT', worker: 'ชิน' },
    { date: '2025-10-25', place: 'อาคาร C', timeStart: '08:30', timeEnd: '08:40', problem: 'ประตูห้องล็อกเกอร์เปิดไม่ได้', solution: 'หยอดน้ำมันและซ่อมกลไกสลักประตู', type: 'PM', worker: 'ปั๊ก' },
    { date: '2025-10-25', place: 'อาคาร D', timeStart: '09:30', timeEnd: '09:55', problem: 'ก๊อกน้ำอ่างล้างมือหยด', solution: 'เปลี่ยนยางรองก๊อกน้ำใหม่', type: 'EM', worker: 'กาญ' },
    { date: '2025-10-25', place: 'อาคาร E', timeStart: '10:00', timeEnd: '10:20', problem: 'เครื่องถ่ายเอกสาร Error', solution: 'เคลียร์กระดาษที่ติดอยู่ในถาด', type: 'INSTALL', worker: 'เคิ้ล, เฟิส' },
    { date: '2025-10-25', place: 'อาคาร B', timeStart: '13:40', timeEnd: '13:55', problem: 'สายแลนหลุด', solution: 'เข้าหัว RJ45 ใหม่', type: 'EM', worker: 'ชิน, กาญ, ปั๊ก' },
    { date: '2025-10-25', place: 'อาคาร C', timeStart: '14:10', timeEnd: '14:25', problem: 'พัดลมดูดอากาศไม่ทำงาน', solution: 'ทำความสะอาดมอเตอร์และใบพัด', type: 'PM', worker: 'ปั๊ก' },
    { date: '2025-10-25', place: 'อาคาร D', timeStart: '15:30', timeEnd: '16:15', problem: 'จอโปรเจคเตอร์แสดงผลสีเพี้ยน', solution: 'ปรับความละเอียดและเปลี่ยนสาย HDMI', type: 'MEETING ROOM', worker: 'เคิ้ล' },
    { date: '2025-10-25', place: 'อาคาร E', timeStart: '16:30', timeEnd: '16:45', problem: 'พื้นกระเบื้องแตก 1 แผ่น', solution: 'สกัดแผ่นเก่าออกและติดแผ่นใหม่', type: 'ETC', worker: 'กาญ' },
    { date: '2025-10-25', place: 'อาคาร B', timeStart: '08:00', timeEnd: '08:20', problem: 'เมาส์คอมพิวเตอร์เสีย', solution: 'เปลี่ยนเมาส์ไร้สายใหม่', type: 'EM', worker: 'ชิน' },
    { date: '2025-10-25', place: 'อาคาร C', timeStart: '09:10', timeEnd: '09:15', problem: 'กลิ่นไม่พึงประสงค์ในห้อง', solution: 'ตรวจสอบท่อระบายน้ำ พบการอุดตันเล็กน้อย', type: 'EM', worker: 'ปั๊ก, กาญ' },
    { date: '2025-10-25', place: 'อาคาร D', timeStart: '10:20', timeEnd: '11:00', problem: 'ลำโพงห้องประชุมเสียงขาด ๆ หาย ๆ', solution: 'เปลี่ยนสายสัญญาณ XLR ใหม่', type: 'EVENT', worker: 'เคิ้ล' },
    { date: '2025-10-25', place: 'อาคาร E', timeStart: '11:30', timeEnd: '11:35', problem: 'รีโมทแอร์กดไม่ติด', solution: 'เปลี่ยนแบตเตอรี่ใหม่', type: 'PM', worker: 'เฟิส' },
    
    // 💥 เพิ่มข้อมูลที่ซ้ำกันเพื่อแสดงในตาราง 5 อันดับ 💥
    { date: '2025-10-26', place: 'อาคาร A', timeStart: '09:00', timeEnd: '09:15', problem: 'ระบบปรับอากาศไม่เย็นเลย', solution: 'เปลี่ยนไส้กรองอากาศ และทำความสะอาดคอยล์เย็น', type: 'EM', worker: 'เฟิส' },
    { date: '2025-10-26', place: 'อาคาร A', timeStart: '09:00', timeEnd: '09:15', problem: 'ระบบปรับอากาศไม่เย็นเลย', solution: 'เปลี่ยนไส้กรองอากาศ และทำความสะอาดคอยล์เย็น', type: 'EM', worker: 'เฟิส' },
    { date: '2025-10-27', place: 'อาคาร A', timeStart: '14:00', timeEnd: '14:20', problem: 'บานพับหน้าต่างหลวม', solution: 'ขันน็อตบานพับให้แน่น', type: 'EM', worker: 'ชิน, เคิ้ล' },
    { date: '2025-10-28', place: 'อาคาร A', timeStart: '14:00', timeEnd: '14:20', problem: 'บานพับหน้าต่างหลวม', solution: 'ขันน็อตบานพับให้แน่น', type: 'EM', worker: 'ชิน, เคิ้ล' }

];

let editingRowIndex = -1; 

// ฟังก์ชันคำนวณสรุปตามประเภทงาน (ตารางแรก)
function calculateSummary() {
    const summary = {
        Total: logData.length,
        EM: 0,
        EVENT: 0,
        MEETING_ROOM: 0,
        INSTALL: 0,
        PM: 0,
        ETC: 0
    };

    logData.forEach(item => {
        const typeKey = item.type.replace(/\s/g, '_'); 
        if (summary.hasOwnProperty(typeKey)) {
            summary[typeKey]++;
        } 
    });

    return summary;
}

// ฟังก์ชันคำนวณสรุปตามรายชื่อคนทำและประเภทงาน (ตารางที่สอง)
function calculateWorkerSummary() {
    const workerSummary = {};

    ALL_WORKERS.forEach(workerName => {
        workerSummary[workerName] = { Total: 0 };
        ALL_TYPES.forEach(type => {
            workerSummary[workerName][type] = 0; 
        });
    });

    logData.forEach(item => {
        const workers = item.worker.split(',').map(w => w.trim()).filter(w => w);
        const itemType = item.type;

        workers.forEach(workerName => {
            if (workerSummary[workerName]) {
                workerSummary[workerName][itemType]++;
                workerSummary[workerName].Total++;
            }
        });
    });

    return workerSummary;
}


// 💥 NEW: ฟังก์ชันคำนวณหา 5 อันดับงานที่ซ้ำเยอะที่สุด
function calculateMostFrequentLogs() {
    // 1. สร้าง Map เพื่อเก็บความถี่ของชุดข้อมูลหลัก
    const frequencyMap = new Map();
    
    logData.forEach(item => {
        // สร้าง Key จาก 4 คุณสมบัติหลักที่ต้องการนับซ้ำ
        const key = `${item.place}|${item.problem}|${item.solution}|${item.type}`;
        
        if (frequencyMap.has(key)) {
            // ถ้า Key นี้เคยมีอยู่แล้ว ให้เพิ่มจำนวนนับ
            const existingEntry = frequencyMap.get(key);
            existingEntry.count++;
        } else {
            // ถ้าเป็น Key ใหม่ ให้เพิ่มเข้า Map
            frequencyMap.set(key, {
                place: item.place,
                problem: item.problem,
                solution: item.solution,
                type: item.type,
                count: 1
            });
        }
    });

    // 2. แปลง Map เป็น Array และกรอง/จัดเรียง
    let frequentLogs = Array.from(frequencyMap.values());
    
    // กรอง: เอาเฉพาะรายการที่ซ้ำกัน (count > 1)
    frequentLogs = frequentLogs.filter(log => log.count > 1);

    // จัดเรียง: เรียงตามจำนวนครั้งที่ซ้ำจากมากไปน้อย
    frequentLogs.sort((a, b) => b.count - a.count);

    // 3. จำกัด: เอาแค่ 5 อันดับแรก
    return frequentLogs.slice(0, 5); 
}


// ฟังก์ชันหลัก: อัปเดตและแสดงผลตารางสรุปทั้งหมด
function updateHomePageSummary() {
    // 1. อัปเดตตารางสรุปประเภทงาน (ตารางแรก)
    const summaryByType = calculateSummary();
    document.getElementById('summaryTotal').textContent = summaryByType.Total;
    document.getElementById('summaryEM').textContent = summaryByType.EM;
    document.getElementById('summaryEVENT').textContent = summaryByType.EVENT;
    document.getElementById('summaryMEETING_ROOM').textContent = summaryByType.MEETING_ROOM;
    document.getElementById('summaryINSTALL').textContent = summaryByType.INSTALL;
    document.getElementById('summaryPM').textContent = summaryByType.PM;
    document.getElementById('summaryETC').textContent = summaryByType.ETC;

    // 2. อัปเดตตารางสรุปรายชื่อคนทำ (ตารางที่สอง)
    const summaryByWorker = calculateWorkerSummary();
    workerSummaryTableBody.innerHTML = ''; 

    let hasWorkerData = false;
    ALL_WORKERS.forEach(workerName => {
        const data = summaryByWorker[workerName];
        if (data && data.Total > 0) { 
            hasWorkerData = true;
            const newRow = workerSummaryTableBody.insertRow();
            
            let cell = newRow.insertCell();
            cell.textContent = workerName;
            cell.style.fontWeight = 'bold';
            
            ALL_TYPES.forEach(type => {
                cell = newRow.insertCell();
                cell.textContent = data[type];
                cell.style.textAlign = 'center';
            });

            cell = newRow.insertCell();
            cell.textContent = data.Total;
            cell.style.textAlign = 'center';
            cell.style.backgroundColor = '#e6f7ff';
        }
    });

    // 3. 💥 NEW: อัปเดตตาราง 5 อันดับงานที่ซ้ำบ่อยที่สุด (ตารางที่สาม)
    const frequentLogs = calculateMostFrequentLogs();
    mostFrequentTableBody.innerHTML = '';

    if (frequentLogs.length > 0) {
        frequentLogs.forEach((log, index) => {
            const newRow = mostFrequentTableBody.insertRow();
            
            // #
            let cell = newRow.insertCell();
            cell.textContent = index + 1;
            cell.style.textAlign = 'center';
            
            // ปัญหาที่พบ (กลุ่ม)
            cell = newRow.insertCell();
            cell.textContent = log.problem;
            
            // สถานที่
            cell = newRow.insertCell();
            cell.textContent = log.place;
            
            // ประเภทงาน
            cell = newRow.insertCell();
            cell.textContent = log.type;

            // การแก้ไข
            cell = newRow.insertCell();
            cell.textContent = log.solution;
            
            // จำนวน (ครั้ง)
            cell = newRow.insertCell();
            cell.textContent = log.count;
            cell.style.textAlign = 'center';
            cell.style.fontWeight = 'bold';
        });
    } else {
        const newRow = mostFrequentTableBody.insertRow();
        const cell = newRow.insertCell();
        cell.colSpan = 6;
        cell.textContent = 'ยังไม่พบงานที่ซ้ำกันบ่อยพอที่จะจัดอันดับ (ต้องซ้ำกันอย่างน้อย 2 ครั้ง)';
        cell.style.textAlign = 'center';
        cell.style.fontStyle = 'italic';
    }

    // จัดการการแสดงผลส่วนหัว (เพื่อความเรียบร้อย)
    document.getElementById('worker-summary-section').style.display = hasWorkerData ? 'block' : 'none';
}


// ฟังก์ชันสำหรับดึงค่าจาก Select Multiple (ไม่เปลี่ยนแปลง)
function getSelectedWorkers() {
    return Array.from(inputWorker.options) 
        .filter(option => option.selected)  
        .map(option => option.value)        
        .join(', ');                        
}

// ฟังก์ชันสำหรับตั้งค่าการเลือกใน Select Multiple (ไม่เปลี่ยนแปลง)
function setSelectedWorkers(workerString) {
    const workersArray = workerString.split(', ').map(name => name.trim());
    Array.from(inputWorker.options).forEach(option => {
        option.selected = workersArray.includes(option.value);
    });
}

// ฟังก์ชันสำหรับล้างช่องกรอกข้อมูลและรีเซ็ตสถานะ (ไม่เปลี่ยนแปลง)
function resetForm() {
    inputDate.value = '';
    inputPlace.value = '';
    inputTimeStart.value = '';
    inputTimeEnd.value = '';
    inputProblem.value = '';
    inputSolution.value = '';
    inputType.value = ''; 
    Array.from(inputWorker.options).forEach(option => {
        option.selected = false;
    });
    outputMessage.textContent = ''; 
    
    submitButton.style.display = 'inline-block';
    editButton.style.display = 'none';
    editingRowIndex = -1; 
}

// ฟังก์ชันสำหรับตรวจสอบเวลา (ไม่เปลี่ยนแปลง)
function validateTime(startTime, endTime) {
    if (!startTime || !endTime) {
        return true; 
    }

    const start = new Date(`2000/01/01 ${startTime}`);
    const end = new Date(`2000/01/01 ${endTime}`);
    
    const diffMinutes = (end - start) / (1000 * 60);

    if (diffMinutes >= 5) {
        return true;
    } else {
        return false;
    }
}

// ฟังก์ชันใหม่: สร้างและเพิ่มแถวเข้าตาราง (ไม่เปลี่ยนแปลง)
function createRow(data, index) {
    const newRow = dataTableBody.insertRow();
    newRow.setAttribute('data-row-id', index); 
    
    newRow.setAttribute('data-raw-date', data.date);

    const cellDataArray = [
        index, 
        formatDate(data.date), 
        data.timeStart, 
        data.timeEnd, 
        data.place, 
        data.problem, 
        data.solution, 
        data.type, 
        data.worker
    ];
    
    cellDataArray.forEach((cellValue, cellIndex) => {
        const newCell = newRow.insertCell(cellIndex);
        newCell.textContent = cellValue;
        if (cellIndex === 0) { newCell.style.textAlign = 'center'; }
    });

    const editCell = newRow.insertCell(cellDataArray.length); 
    const editBtn = document.createElement('button');
    editBtn.textContent = 'แก้ไข';
    editBtn.classList.add('edit-btn');
    editBtn.onclick = () => editEntry(newRow);
    editCell.appendChild(editBtn);

    const deleteCell = newRow.insertCell(cellDataArray.length + 1); 
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'ลบ';
    deleteBtn.classList.add('delete-btn'); 
    deleteBtn.onclick = () => deleteEntry(index - 1, newRow); 
    deleteCell.appendChild(deleteBtn);
}


// ฟังก์ชันใหม่: โหลดข้อมูลเริ่มต้นเข้าตาราง (ไม่เปลี่ยนแปลง)
function loadDefaultData() {
    logData.forEach((data, index) => {
        createRow(data, index + 1);
    });
}

// ฟังก์ชันสำหรับปรับปรุงลำดับในตาราง (ไม่เปลี่ยนแปลง)
function updateRowIndices() {
    const allRows = dataTableBody.querySelectorAll('tr');
    allRows.forEach((row, index) => {
        const newIndex = index + 1;
        row.cells[0].textContent = newIndex; 
        row.setAttribute('data-row-id', newIndex); 
        
        const deleteBtn = row.cells[10].querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.onclick = () => deleteEntry(newIndex - 1, row);
        }
    });
}

// ฟังก์ชันสำหรับลบข้อมูล
function deleteEntry(dataIndex, rowElement) {
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบ Log ลำดับที่ ${dataIndex + 1}?`)) {
        return; 
    }

    logData.splice(dataIndex, 1); 
    rowElement.remove();
    updateRowIndices(); 
    updateHomePageSummary();
    resetForm(); 

    outputMessage.textContent = `ลบ Log ลำดับที่ ${dataIndex + 1} เรียบร้อยแล้ว!`;
    outputMessage.style.color = 'red';
}


// ฟังก์ชันที่จะทำงานเมื่อกดปุ่ม "บันทึกข้อมูล" หรือ "บันทึกการแก้ไข" (ไม่เปลี่ยนแปลงหลัก)
function handleSubmission() {
    const selectedWorkers = getSelectedWorkers(); 
    
    const data = {
        date: inputDate.value, 
        place: inputPlace.value.trim(),
        timeStart: inputTimeStart.value, 
        timeEnd: inputTimeEnd.value,     
        problem: inputProblem.value.trim(),
        solution: inputSolution.value.trim(),
        type: inputType.value, 
        worker: selectedWorkers 
    };
    
    // 1. ตรวจสอบเงื่อนไขการกรอกข้อมูลพื้นฐาน
    if (!data.problem || !data.type || data.worker === "") {
        outputMessage.textContent = 'กรุณาใส่ "ปัญหาที่เจอ", เลือก "ประเภทงาน" และเลือก "ชื่อคนทำ" อย่างน้อย 1 คน';
        outputMessage.style.color = 'red';
        return; 
    }
    
    if (!data.date) {
        outputMessage.textContent = 'กรุณาเลือก "วันที่" ค่ะ';
        outputMessage.style.color = 'red';
        return;
    }

    // 2. ตรวจสอบเงื่อนไขเวลา
    if (data.timeStart && data.timeEnd && !validateTime(data.timeStart, data.timeEnd)) {
        outputMessage.textContent = 'เวลาจบต้องมากกว่าเวลาเริ่มอย่างน้อย 5 นาที!';
        outputMessage.style.color = 'red';
        return; 
    }
    
    // 3. ดำเนินการบันทึก/แก้ไข
    if (editingRowIndex === -1) {
        logData.push(data); 
        const newIndex = logData.length;
        createRow(data, newIndex); 
        outputMessage.textContent = `บันทึก Log ลำดับที่ ${newIndex} เรียบร้อยแล้ว!`;
        outputMessage.style.color = 'blue';

    } else {
        logData[editingRowIndex - 1] = data; 
        const rowToEdit = dataTableBody.querySelector(`tr[data-row-id="${editingRowIndex}"]`);
        if (rowToEdit) {
            rowToEdit.cells[1].textContent = formatDate(data.date); 
            rowToEdit.cells[2].textContent = data.timeStart;
            rowToEdit.cells[3].textContent = data.timeEnd;
            rowToEdit.cells[4].textContent = data.place; 
            rowToEdit.cells[5].textContent = data.problem;
            rowToEdit.cells[6].textContent = data.solution;
            rowToEdit.cells[7].textContent = data.type; 
            rowToEdit.cells[8].textContent = data.worker;
            rowToEdit.setAttribute('data-raw-date', data.date); 
            outputMessage.textContent = `แก้ไข Log ลำดับที่ ${editingRowIndex} เรียบร้อยแล้ว!`;
            outputMessage.style.color = 'green';
        }
    }
    
    updateHomePageSummary();
    resetForm(); 
}

// ฟังก์ชันเมื่อกดปุ่ม "แก้ไข" ในตาราง (ไม่เปลี่ยนแปลง)
function editEntry(row) {
    showPage('log');

    editingRowIndex = parseInt(row.getAttribute('data-row-id')); 

    inputDate.value = row.getAttribute('data-raw-date'); 
    inputTimeStart.value = row.cells[2].textContent;
    inputTimeEnd.value = row.cells[3].textContent;
    inputPlace.value = row.cells[4].textContent; 
    inputProblem.value = row.cells[5].textContent;
    inputSolution.value = row.cells[6].textContent;
    inputType.value = row.cells[7].textContent; 
    setSelectedWorkers(row.cells[8].textContent); 

    submitButton.style.display = 'none';
    editButton.style.display = 'inline-block';
    
    outputMessage.textContent = `กำลังแก้ไข Log ลำดับที่ ${editingRowIndex}`;
    outputMessage.style.color = 'orange';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// === ส่วนที่ 3: การทำงานเมื่อโหลดสคริปต์ ===
loadDefaultData();
updateHomePageSummary(); 
showPage('home'); 
submitButton.addEventListener('click', handleSubmission);
editButton.addEventListener('click', handleSubmission);
