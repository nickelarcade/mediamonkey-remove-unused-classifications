'use strict';

var UI;
var busy = false;
var rows = [];
var labels = { 1: 'Tempo', 2: 'Mood', 3: 'Occasion', 4: 'Quality' };
var previewSQL = "SELECT l.IDListType, l.ID, l.TextData FROM Lists l " +
    "WHERE l.IDListType IN (1,2,3,4) AND NOT EXISTS " +
    "(SELECT 1 FROM ListsSongs s WHERE s.IDList=l.ID) " +
    "ORDER BY 1, 3, 2";

function setBusy(value) {
    busy = value;
    UI.btnRemove.controlClass.disabled = value;
    UI.selectAll.disabled = value;
    UI.selectNone.disabled = value;
    UI.refresh.disabled = value;
}

function renderRows() {
    UI.entries.textContent = '';
    var previousType = 0;
    rows.forEach(function (row) {
        if (row.type !== previousType) {
            var heading = document.createElement('h3');
            heading.textContent = labels[row.type];
            UI.entries.appendChild(heading);
            previousType = row.type;
        }
        var label = document.createElement('label');
        label.style.display = 'block';
        label.style.padding = '3px';
        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.type = String(row.type);
        checkbox.dataset.id = String(row.id);
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(' ' + (row.value || '(empty value)')));
        UI.entries.appendChild(label);
    });
}

async function reload() {
    if (busy) return;
    setBusy(true);
    UI.status.textContent = 'Checking the library...';
    try {
        var result = await app.db.getQueryResultAsync(previewSQL);
        var found = [];
        while (!result.eof) {
            found.push({ type: Number(result.fields.getValue(0)), id: Number(result.fields.getValue(1)), value: result.fields.getValue(2) });
            result.next();
        }
        rows = found;
        renderRows();
        UI.status.textContent = rows.length ? rows.length + ' unused values found.' : 'No unused values found.';
    } catch (error) {
        rows = [];
        renderRows();
        UI.status.textContent = 'Could not read the library: ' + String(error);
    } finally {
        setBusy(false);
    }
}

function selectedRows() {
    return Array.from(UI.entries.querySelectorAll('input[type=checkbox]:checked')).map(function (box) {
        return { type: Number(box.dataset.type), id: Number(box.dataset.id) };
    }).filter(function (row) {
        return Number.isSafeInteger(row.id) && row.id > 0 && row.type >= 1 && row.type <= 4;
    });
}

async function removeSelected(selection) {
    if (busy) return;
    setBusy(true);
    UI.status.textContent = 'Removing selected values...';
    try {
        // Recheck usage at the moment of deletion.
        var classificationIds = selection.map(function (row) { return row.id; });
        if (classificationIds.length) {
            await app.db.executeQueryAsync('DELETE FROM Lists WHERE IDListType IN (1,2,3,4) AND ID IN (' + classificationIds.join(',') + ') AND NOT EXISTS (SELECT 1 FROM ListsSongs s WHERE s.IDList=Lists.ID)');
        }
        try { uitools.refreshView(); } catch (ignored) {}
        setBusy(false);
        await reload();
        UI.status.textContent = 'Cleanup finished. Values that became used were kept. Restart MediaMonkey if dropdowns have not refreshed.';
    } catch (error) {
        setBusy(false);
        await reload();
        UI.status.textContent = 'Cleanup did not finish; some selected values may have been removed. Review the refreshed list. Error: ' + String(error);
    }
}

function init() {
    this.title = 'Remove Unused Classifications';
    UI = getAllUIElements();
    localListen(UI.selectAll, 'click', function () {
        UI.entries.querySelectorAll('input[type=checkbox]').forEach(function (box) { box.checked = true; });
    });
    localListen(UI.selectNone, 'click', function () {
        UI.entries.querySelectorAll('input[type=checkbox]').forEach(function (box) { box.checked = false; });
    });
    localListen(UI.refresh, 'click', reload);
    localListen(UI.btnRemove, 'click', function () {
        if (busy) return;
        var selection = selectedRows();
        if (!selection.length) {
            UI.status.textContent = 'Select at least one value to remove.';
            return;
        }
        messageDlg('Remove the ' + selection.length + ' selected unused values? This also removes any selected unused built-in choices.', 'Confirmation', ['btnYes', 'btnNo'], {
            defaultButton: 'btnNo', title: 'Remove Unused Classifications'
        }, function (result) {
            if (result.btnID === 'btnYes') removeSelected(selection);
        });
    });
    reload();
}
