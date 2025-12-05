$(document).ready(function () {
    const apiEndpoints = {
        users: "https://finalproject.site/api/v1/users",
        students: "https://finalproject.site/api/v1/students",
        movies: "https://finalproject.site/api/v1/movies",
        products: "https://finalproject.site/api/v1/products"
    };

    let currentEndpoint = ""; // To keep track of the currently active endpoint

    // Utility Functions
    function fetchData(endpoint) {
        currentEndpoint = endpoint;
        $.ajax({
            url: endpoint,
            type: "GET",
            beforeSend: function () {
                $("#content").html("<p>Loading...</p>");
            },
            success: function (data) {
                displayData(data);
            },
            error: function () {
                alert("Error fetching data.");
            }
        });
    }

    function displayData(data) {
        if (!data || data.length === 0) {
            $("#content").html("<p>No records found.</p>");
            return;
        }

        let html = "<table><tr>";
        for (let key in data[0]) {
            html += <th>${key}</th>;
        }
        html += <th>Actions</th>
        </tr>;

        data.forEach(item => {
            html += "<tr>";
            for (let key in item) {
                html += <td>${item[key]}</td>;
            }
            html += `
                <td>
                    <button class="edit-btn" data-id="${item.id}">Edit</button>
                    <button class="delete-btn" data-id="${item.id}">Delete</button>
                </td>
            `;
            html += "</tr>";
        });
        html += "</table>";
        html += <button id="add-record-btn">Add New Record</button>;
        $("#content").html(html);
    }

    function addRecord(endpoint, formData) {
        $.ajax({
            url: endpoint,
            type: "POST",
            data: JSON.stringify(formData),
            contentType: "application/json",
            success: function () {
                alert("Record added successfully!");
                fetchData(endpoint);
            },
            error: function (xhr) {
                alert("Error adding record: " + xhr.responseText);
            }
        });
    }

    function updateRecord(endpoint, id, updatedData) {
        $.ajax({
            url: ${endpoint}/${id},
            type: "PUT",
            data: JSON.stringify(updatedData),
            contentType: "application/json",
            success: function () {
                alert("Record updated successfully!");
                fetchData(endpoint);
            },
            error: function (xhr) {
                alert("Error updating record: " + xhr.responseText);
            }
        });
    }

    function deleteRecord(endpoint, id) {
        if (confirm("Are you sure you want to delete this record?")) {
            $.ajax({
                url: ${endpoint}/${id},
                type: "DELETE",
                success, function () {
                    alert("Record deleted successfully!");
                    fetchData(endpoint);
                },
                error, function (xhr) {
                    alert("Error deleting record: " + xhr.responseText);
                }
            });
        }
    }

    // Dynamic Modal for Add/Edit Form
    function showFormModal(record = null) {
        const modalHtml = `
            <div id="form-modal">
                <div id="modal-content">
                    <h3>${record ? "Edit Record" : "Add New Record"}</h3>
                    <form id="record-form">
                        ${Object.keys(record || { name: "", description: "", price: 0 }).map(key => `
                            <div>
                                <label>${key}</label>
                                <input type="text" name="${key}" value="${record ? record[key] : ""}" required />
                            </div>
                        `).join("")}
                        <button type="submit">${record ? "Update" : "Add"}</button>
                        <button type="button" id="close-modal">Cancel</button>
                    </form>
                </div>
            </div>
        `;
        $("body").append(modalHtml);

        // Close Modal
        $("#close-modal").click(() => {
            $("#form-modal").remove();
        });

        // Handle Form Submission
        $("#record-form").submit(function (e) {
            e.preventDefault();
            const formData = {};
            $(this).serializeArray().forEach(field => {
                formData[field.name] = field.value;
            });

            if (record) {
                updateRecord(currentEndpoint, record.id, formData);
            } else {
                addRecord(currentEndpoint, formData);
            }
            $("#form-modal").remove();
        });
    }

    // Event Handlers
    $("#users-btn").click(() => fetchData(apiEndpoints.users));
    $("#students-btn").click(() => fetchData(apiEndpoints.students));
    $("#movies-btn").click(() => fetchData(apiEndpoints.movies));
    $("#products-btn").click(() => fetchData(apiEndpoints.products));

    $(document).on("click", "#add-record-btn", () => showFormModal());
    $(document).on("click", ".edit-btn", function () {
        const id = $(this).data("id");
        $.ajax({
            url: ${currentEndpoint}/${id},
            type: "GET",
            success: function (data) {
                showFormModal(data);
            },
            error: function () {
                alert("Error fetching record details.");
            }
        });
    });

    $(document).on("click", ".delete-btn", function () {
        const id = $(this).data("id");
        deleteRecord(currentEndpoint, id);
    });
});
