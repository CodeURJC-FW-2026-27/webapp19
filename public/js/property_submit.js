// Sends the property form (create or edit) without reloading the page (classic script).
// Must be loaded after property_form.js, which prevents the event when the form is invalid.
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('propertyForm');
    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        // Invalid form: the client validation already stopped it.
        if (event.defaultPrevented) {
            return;
        }
        event.preventDefault();

        submitFormAsync(form, (data) => {
            window.location.assign(data.redirectUrl);
        });
    });
});
