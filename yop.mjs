// Kirish oynasi: ishini tugatib yopiladi; yopilmasa, saytning o'ziga o'tadi
const g = document.body.dataset.keyin; if (document.body.dataset.oyna) window.close(); setTimeout(() => location.replace(g), document.body.dataset.oyna ? 600 : 0);
