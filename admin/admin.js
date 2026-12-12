
const table = document.getElementById("bookingTable");
const message = document.getElementById("tableMessage");

let allBookings = [];

function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "-";
    return cell;
}

function createPaymentButton(booking) {
    const cell = document.createElement("td");
    const button = document.createElement("button");
    button.type = "button";
    button.className = booking.ticket_number ? "payment-button paid" : "payment-button";
    button.textContent = booking.ticket_number
        ? (booking.ticket_whatsapp_sent ? "Payment Collected" : "Retry Ticket WhatsApp")
        : "Mark Payment Collected";
    button.disabled = booking.status === "Cancelled" || booking.ticket_whatsapp_sent === 1;

    button.addEventListener("click", async () => {
        const confirmation = booking.ticket_number
            ? "WhatsApp ticket delivery failed earlier. Retry sending the same ticket?"
            : "Confirm that the owner has collected the full payment?";
        if (!window.confirm(confirmation)) return;

        button.disabled = true;
        button.textContent = "Processing...";
        try {
            const response = await fetch(
                `/api/admin/bookings/${booking.id}/collect-payment`,
                { method: "POST" }
            );
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || "Unable to process payment.");

            alert(`${result.message}\\nTicket Number: ${result.ticketNumber}`);
            await loadBookings();
        } catch (error) {
            alert(error.message || "Unable to process payment.");
            await loadBookings();
        }
    });

    cell.appendChild(button);
    return cell;
}

function addBookingRow(booking) {
    const row = document.createElement("tr");

    const packageNames = {
        stag: "Stag",
        couple: "Couple",
        couple_stay: "Couple with Stay"
    };

    const stayDates = booking.checkin
        ? `${booking.checkin} to ${booking.checkout}`
        : "Not applicable";

    row.appendChild(createCell(booking.ref_number));
    row.appendChild(createCell(booking.full_name));
    row.appendChild(createCell(booking.whatsapp));
    row.appendChild(createCell(packageNames[booking.package] || booking.package));
    row.appendChild(createCell(stayDates));
    row.appendChild(createCell(formatMoney(booking.total_amount)));
    row.appendChild(createCell(booking.status));
    row.appendChild(createCell(booking.ticket_number || "Not generated"));
    row.appendChild(createPaymentButton(booking));

    table.appendChild(row);
}

function displayBookings(bookings) {
    table.replaceChildren();

    if (bookings.length === 0) {
        message.textContent = "No matching booking enquiries found.";
        return;
    }

    bookings.forEach(addBookingRow);

    message.textContent = `${bookings.length} booking enquiries found.`;
}

function searchBookings() {
    const searchInput = document.getElementById("bookingSearch");

    if (!searchInput) return;

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredBookings = allBookings.filter(booking => {
        const reference = String(booking.ref_number || "").toLowerCase();
        const name = String(booking.full_name || "").toLowerCase();
        const whatsapp = String(booking.whatsapp || "")
            .replace(/\D/g, "");

        const searchNumber = searchTerm.replace(/\D/g, "");

        return (
            reference.includes(searchTerm) ||
            name.includes(searchTerm) ||
            (searchNumber && whatsapp.includes(searchNumber))
        );
    });

    displayBookings(filteredBookings);
}

async function loadBookings() {
    message.textContent = "Loading enquiries...";
    table.replaceChildren();

    try {
        const response = await fetch("/api/admin/bookings");

        if (response.status === 401) {
            window.location.href = "/admin/login";
            return;
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load bookings.");
        }

        allBookings = result.bookings || [];

        document.getElementById("totalCount").textContent =
            allBookings.length;

        document.getElementById("newCount").textContent =
            allBookings.filter(item => item.status === "New").length;

        document.getElementById("confirmedCount").textContent =
            allBookings.filter(item => item.status === "Confirmed").length;

        document.getElementById("cancelledCount").textContent =
            allBookings.filter(item => item.status === "Cancelled").length;

        searchBookings();

        if (allBookings.length === 0) {
            message.textContent = "No booking enquiries received yet.";
        }

    } catch (error) {
        message.textContent = error.message;
    }
}

document.getElementById("refreshButton").addEventListener(
    "click",
    loadBookings
);

document.getElementById("logoutButton").addEventListener(
    "click",
    async () => {
        const response = await fetch("/api/admin/logout", {
            method: "POST"
        });

        if (response.ok) {
            window.location.href = "/admin/login";
        } else {
            alert("Unable to log out. Please try again.");
        }
    }
);

const searchInput = document.getElementById("bookingSearch");

if (searchInput) {
    searchInput.addEventListener("input", searchBookings);
}

loadBookings();
