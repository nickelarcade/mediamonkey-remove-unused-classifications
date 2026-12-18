actions.removeUnusedClassifications = {
    title: 'Remove Unused Classifications',
    execute: function () {
        uitools.openDialog('dlgRemoveUnusedClassifications', {
            show: true,
            modal: true,
            notShared: true,
            title: 'Remove Unused Classifications'
        });
    }
};
window._menuItems.file.action.submenu.push({
    action: actions.removeUnusedClassifications,
    order: 51,
    grouporder: 10
});
