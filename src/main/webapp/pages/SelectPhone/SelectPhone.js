/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.onReady = function () {
    // Restore device selection from sessionStorage
    Page.selectedOption = "Bring you Own phone";
    var savedSelection = sessionStorage.getItem('selectedDeviceOption');

    if (savedSelection) {
        var selectedDevice = JSON.parse(savedSelection);
        var phoneOptions = Page.Variables.phoneOptionsModel.dataSet;

        // Update selection state based on saved data
        phoneOptions.forEach(function (phone) {
            phone.selected = phone.id === selectedDevice.id;
            Page.selectedOption = selectedDevice.title;
        });

        // Update the variable to trigger UI refresh
        Page.Variables.phoneOptionsModel.dataSet = phoneOptions;
    }

    // Sync Page.selectedOption to App.Variables.stvselecteddevice

    App.Variables.stvselecteddevice.dataSet.dataValue = Page.selectedOption;
};

Page.phoneOptionsModelList1Click = function ($event, widget) {

    Page.selectedOption = widget.item.title;
    sessionStorage.setItem('selectedDeviceOption', JSON.stringify({
        id: item.id,
        title: item.title
    }));

    // Update the variable to trigger UI refresh
    Page.Variables.phoneOptionsModel.dataSet = Page.selectedOption;
};
