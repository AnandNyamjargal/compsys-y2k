'use strict';

// 1. Туслах функцүүд
function element(id) {
    return document.getElementById(id);
}

function show(id, value) {
    element(id).textContent = value;
}

function readYear(id) {
    const input = element(id);
    if (input.value === '' || !input.validity.valid) {
        return null;
    }
    return Number(input.value);
}

function twoDigits(year) {
    return String(year).padStart(2, '0');
}

function getPivot() {
    return Number(element('pivot').value);
}

// 2. Үндсэн Y2K логик (C эх кодтой ижил)
function oldYear(yy) {
    return 1900 + yy;
}

function windowYear(yy, pivot) {
    if (yy >= pivot) {
        return 1900 + yy;
    }
    return 2000 + yy;
}

function updatePivot() {
    const pivot = getPivot();
    show('pivotValue', twoDigits(pivot));
    if (pivot === 0) {
        show('pivotRule', '00–99 → 19xx');
    } else {
        show('pivotRule', twoDigits(pivot) + '–99 → 19xx\n00–' + twoDigits(pivot - 1) + ' → 20xx');
    }
}

// 3. Туршилт 1: Нас тооцоолох
function calculateAge() {
    const birth = readYear('birth');
    const today = readYear('today');
    const pivot = getPivot();

    if (birth === null || today === null) {
        clearResults(['ageOld', 'ageNew'], ['ageOldFormula', 'ageNewFormula']);
        element('ageBars').style.display = 'none';
        return;
    }

    const oldAge = oldYear(today) - oldYear(birth);
    const newAge = windowYear(today, pivot) - windowYear(birth, pivot);

    show('ageOld', oldAge);
    show('ageNew', newAge);
    show('ageOldFormula', `${oldYear(today)} − ${oldYear(birth)} = ${oldAge}`);
    show('ageNewFormula', `${windowYear(today, pivot)} − ${windowYear(birth, pivot)} = ${newAge}`);

    element('ageBars').style.display = '';
    drawAgeBar('oldBar', 'oldBarLabel', oldAge);
    drawAgeBar('newBar', 'newBarLabel', newAge);
}

// 4. Туршилт 2: Он харьцуулах
function compareYears() {
    const first = readYear('first');
    const second = readYear('second');
    const pivot = getPivot();

    if (first === null || second === null) {
        clearResults(['sortOld', 'sortNew'], ['sortOldFormula', 'sortNewFormula']);
        element('yearPoints').style.display = 'none';
        return;
    }

    const oldFirst = oldYear(first);
    const oldSecond = oldYear(second);
    const newFirst = windowYear(first, pivot);
    const newSecond = windowYear(second, pivot);

    show('sortOld', oldFirst < oldSecond ? 'TRUE' : 'FALSE');
    show('sortNew', newFirst < newSecond ? 'TRUE' : 'FALSE');
    show('sortOldFormula', `${oldFirst} < ${oldSecond}`);
    show('sortNewFormula', `${newFirst} < ${newSecond}`);

    element('yearPoints').style.display = '';
    drawYearPoint('oldFirst', oldFirst);
    drawYearPoint('oldSecond', oldSecond);
    drawYearPoint('newFirst', newFirst);
    drawYearPoint('newSecond', newSecond);
}

// 5. Туршилт 3: Windowing хөрвүүлэлт
function convertYear() {
    const yy = readYear('yy');
    const pivot = getPivot();

    drawWindowGraph(pivot);
    if (yy === null) {
        clearResults(['windowValue'], ['windowFormula']);
        element('selectedYear').style.display = 'none';
        return;
    }

    const year = windowYear(yy, pivot);
    const century = yy >= pivot ? 1900 : 2000;
    show('windowValue', year);
    show('windowFormula', `${century} + ${twoDigits(yy)} = ${year}`);

    element('selectedYear').style.display = '';
    element('selectedYear').setAttribute('cx', windowX(yy));
    element('selectedYear').setAttribute('cy', windowY(year));
}

// 6. График зурах функцүүд
// SVG-ийн бэлэн дүрсүүдийн байрлал, хэмжээг өөрчилнө.
function clearResults(values, formulas) {
    for (const id of values) {
        show(id, '—');
    }
    for (const id of formulas) {
        show(id, '00–99 бүхэл тоо оруулна уу');
    }
}

function drawAgeBar(barId, labelId, age) {
    const zero = 245;             // 0-ийн байрлал
    const end = zero + age * 1.8; // Нэг жил = 1.8 SVG нэгж
    element(barId).setAttribute('x', Math.min(zero, end));
    element(barId).setAttribute('width', Math.max(2, Math.abs(end - zero)));
    element(labelId).setAttribute('x', Math.max(76, Math.min(425, end)));
    show(labelId, age);
}

function drawYearPoint(prefix, year) {
    const x = 65 + (year - 1900) * 1.8;
    element(prefix + 'Point').setAttribute('cx', x);
    element(prefix + 'Label').setAttribute('x', x);
    show(prefix + 'Label', year);
}

// YY болон YYYY утгыг графикийн координат руу хөрвүүлэх.
function windowX(yy) {
    return 60 + yy / 99 * 565;
}

function windowY(year) {
    return 165 - (year - 1900) * 0.7;
}

function drawWindowLine(id, first, last, pivot) {
    const line = element(id);
    line.style.display = first > last ? 'none' : '';
    if (first > last) return;

    line.setAttribute('x1', windowX(first));
    line.setAttribute('y1', windowY(windowYear(first, pivot)));
    line.setAttribute('x2', windowX(last));
    line.setAttribute('y2', windowY(windowYear(last, pivot)));
}

function drawWindowGraph(pivot) {
    drawWindowLine('years2000', 0, pivot - 1, pivot);
    drawWindowLine('years1900', pivot, 99, pivot);
    const line = element('pivotLine');
    line.style.display = pivot === 0 ? 'none' : '';
    line.setAttribute('x1', windowX(pivot));
    line.setAttribute('x2', windowX(pivot));
}

// 7. Оролт өөрчлөгдөх бүрд үр дүнг шинэчлэх
function updateAll() {
    updatePivot();
    calculateAge();
    compareYears();
    convertYear();
}

function reset() {
    element('pivot').value = 70;
    element('birth').value = 75;
    element('today').value = '00';
    element('first').value = 99;
    element('second').value = '00';
    element('yy').value = '00';
    updateAll();
}

element('pivot').addEventListener('input', updateAll);
element('birth').addEventListener('input', calculateAge);
element('today').addEventListener('input', calculateAge);
element('first').addEventListener('input', compareYears);
element('second').addEventListener('input', compareYears);
element('yy').addEventListener('input', convertYear);
element('reset').addEventListener('click', reset);

// YY оролтыг хоёр оронтой харагдуулна.
for (const id of ['birth', 'today', 'first', 'second', 'yy']) {
    element(id).addEventListener('blur', function () {
        const year = readYear(id);
        if (year !== null) element(id).value = twoDigits(year);
    });
}

updateAll();
