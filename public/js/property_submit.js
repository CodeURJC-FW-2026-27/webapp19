document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('propertyForm');
    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        if (event.defaultPrevented) {
            return;
        }
        event.preventDefault();

        submitFormAsync(form, (data) => {
            window.location.assign(data.redirectUrl);
        });
    });
});
