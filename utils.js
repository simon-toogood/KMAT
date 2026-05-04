export function loadCSV(url) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, false); // ❗ synchronous request

    xhr.send(null);

    if (xhr.status !== 200) {
        throw new Error("Failed to load CSV: " + xhr.status);
    }

    let text = xhr.responseText;
    text = text.replace(/\r/g, "")   // remove Windows \r

    const rows = text.trim().split("\n");
    const headers = rows[0].split(",");

    return rows.slice(1).map(row => {
        const values = row.split(",");
        const obj = {};
        headers.forEach((h, i) => obj[h] = values[i]);
        return obj;
    });
}
