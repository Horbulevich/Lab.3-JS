var pinyatas = [
    { name: 'Єдиноріг', price: 550, cat: 'kids', desc: 'Чарівна піньята', img: 'https://images.prom.ua/3952722417_w640_h640_pinyata-yedinorig-yedinorizhok.jpg' },
    { name: 'Кавун', price: 400, cat: 'fruit', desc: 'Соковитий настрій', img: 'https://images.prom.ua/3805087832_w640_h640_pinyata-arbuz-pinata.jpg' },
    { name: 'Динозавр', price: 650, cat: 'kids', desc: 'Могутній Ті-Рекс', img: 'https://images.prom.ua/4021982677_w640_h320_pinyata-dinozavr-drakon.jpg' },
    { name: 'Ананас', price: 480, cat: 'fruit', desc: 'Тропічне свято', img: 'https://images.prom.ua/3805288867_w640_h640_3805288867.jpg' },
    { name: 'Зірка', price: 350, cat: 'all', desc: 'Золота зірка', img: 'https://images.prom.ua/6528905601_w640_h640_6528905601.jpg' },
    { name: 'Бетмен', price: 800, cat: 'kids', desc: 'Супергерой', img: 'https://creativeplay.com.ua/img/products/original/k4sKQemEZ_tyY0CFfT2udMSGOg6NBX3a.webp?v=1773486774'},
    { name: 'Happy Birthday', price: 850, cat: 'all', desc: 'з Днем Народження біла з бантиками', img: 'https://content.rozetka.com.ua/goods/images/big/544796713.jpg' },
    { name: 'Пушин', price: 700, cat: 'all', desc: 'Чарівна піньята', img: 'https://idea.kh.ua/image/cache/catalog/tovary/tovaridljaprazdnika/pinata/0008-153-800x800.jpg' },
    { name: 'Майнкрафт', price: 450, cat: 'all', desc: 'Яскрава піньята', img: 'https://images.prom.ua/5710706238_w640_h640_5710706238.jpg' },
];

var newsList = [
    { title: "Ми відкрилися!", date: "2023-05-11T10:00", type: "normal", text: "Ласкаво просимо!" },
    { title: "АКЦІЯ НА ВИХІДНІ", date: "2026-03-21T09:00", type: "important", text: "Знижка -20%!" },
    { title: "НОВИЙ ГРАФІК", date: "2026-04-20T12:30", type: "very-important", text: "Працюємо до 22:00." }
];

var cart = []; 
var iter = 0;
var step = 4;
var currentCategory = 'all';
let chartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    drawItems();
    drawNews();
    initChart();
    startAds();

    document.getElementById("moreItemsBtn").addEventListener("click", drawItems);
    document.getElementById("searchInput").addEventListener("input", filterItems);
    document.getElementById("sortPrice").addEventListener("change", sortAndDraw);
    document.getElementById("cartOpenBtn").addEventListener("click", toggleCart);
    document.getElementById("closeCartBtn").addEventListener("click", toggleCart);
    document.getElementById("chartType").addEventListener("change", initChart);
    document.getElementById("authBtn").addEventListener("click", showAuth);
    document.getElementById("sendOrderBtn").addEventListener("click", () => alert("Замовлення прийнято!"));

    document.querySelectorAll(".cat-filter").forEach(btn => {
        btn.addEventListener("click", () => changeCat(btn.getAttribute("data-cat")));
    });
});

function allowDrop(ev) { ev.preventDefault(); }
function drag(ev, name) { ev.dataTransfer.setData("text", name); }
function drop(ev) {
    ev.preventDefault();
    var data = ev.dataTransfer.getData("text");
    addToCart(data);
}

function drawItems() {
    var gallery = document.getElementById("gallery");
    var filtered = pinyatas.filter(p => currentCategory === 'all' || p.cat === currentCategory);
    var limit = iter + step;

    while(iter < limit && iter < filtered.length) {
        let p = filtered[iter];
        let card = document.createElement("div");
        card.className = "item-card";
        card.draggable = true; 
        card.ondragstart = (e) => drag(e, p.name);
        
        card.innerHTML = `
            <img src="${p.img}" draggable="false">
            <h3>${p.name}</h3>
            <b>${p.price} грн</b><br><br>
            <button onclick="addToCart('${p.name}')">В кошик</button>
        `;
        gallery.appendChild(card);
        iter++;
    }
    document.getElementById("moreItemsBtn").style.display = (iter >= filtered.length) ? "none" : "inline-block";
}

function addToCart(name) {
    let product = pinyatas.find(p => p.name === name);
    let inCart = cart.find(item => item.name === name);

    if (inCart) {
        inCart.qty++;
    } else {
        cart.push({ name: product.name, price: product.price, qty: 1 });
    }
    renderCart();
    updateChart(); 
}

function renderCart() {
    let list = document.getElementById("cartList");
    let countSpan = document.getElementById("count");
    list.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
        let sum = item.price * item.qty;
        total += sum;
        list.innerHTML += `
            <div class="cart-item">
                <span>${item.name}</span>
                <input type="number" value="${item.qty}" min="1" onchange="changeQty(${index}, this.value)">
                <span>${sum} грн</span>
                <button onclick="removeFromCart(${index})">❌</button>
            </div>
        `;
    });

    if(countSpan) countSpan.innerText = cart.length;
    document.getElementById("cartTotal").innerText = `Загалом: ${total} грн`;
}

function changeQty(index, val) {
    cart[index].qty = parseInt(val);
    renderCart();
    updateChart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();
    updateChart();
}

function toggleCart() {
    document.getElementById("cartSide").classList.toggle("open");
}

function drawNews() {
    let area = document.getElementById("newsArea");
    let sortedNews = [...newsList].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    area.innerHTML = "";
    sortedNews.forEach(n => {
        let dateObj = new Date(n.date);
        let dateStr = dateObj.toLocaleDateString() + " " + dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        area.innerHTML += `
            <div class="news-item ${n.type}" onclick="this.querySelector('p').style.display='block'">
                <strong>${n.title}</strong> <small>${dateStr}</small>
                <p style="display:none; margin-top:5px;">${n.text}</p>
            </div>
        `;
    });
}

function initChart() {
    const chartEl = document.getElementById('myChart');
    if(!chartEl) return;
    const ctx = chartEl.getContext('2d');
    const type = document.getElementById('chartType').value;

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: pinyatas.map(p => p.name),
            datasets: [{
                label: 'Ціни товарів',
                data: pinyatas.map(p => p.price),
                backgroundColor: ['#ff477e', '#54a0ff', '#5f27cd', '#ff9f43', '#1dd1a1', '#ee5253']
            }]
        },
        options: { responsive: true }
    });
}

function updateChart() {
    if(!chartInstance) return;
    let counts = pinyatas.map(p => {
        let item = cart.find(c => c.name === p.name);
        return item ? item.qty : 0;
    });
    chartInstance.data.datasets[0].label = "Кількість у кошику (Аналітика)";
    chartInstance.data.datasets[0].data = counts;
    chartInstance.update();
}

function changeCat(cat) {
    currentCategory = cat;
    iter = 0;
    document.getElementById("gallery").innerHTML = "";
    drawItems();
}

function sortAndDraw() {
    let sort = document.getElementById("sortPrice").value;
    if(sort === "up") pinyatas.sort((a,b) => a.price - b.price);
    if(sort === "down") pinyatas.sort((a,b) => b.price - a.price);
    iter = 0;
    document.getElementById("gallery").innerHTML = "";
    drawItems();
}

function filterItems() {
    let val = document.getElementById("searchInput").value.toLowerCase();
    document.getElementById("gallery").innerHTML = "";
    pinyatas.filter(p => p.name.toLowerCase().includes(val)).forEach(p => {
        document.getElementById("gallery").innerHTML += `
            <div class="item-card">
                <img src="${p.img}">
                <h3>${p.name}</h3>
                <b>${p.price} грн</b>
                <button onclick="addToCart('${p.name}')">В кошик</button>
            </div>`;
    });
}

function startAds() {
    setTimeout(() => {
        const modal = document.getElementById("modalAds");
        if(!modal) return;
        modal.style.display = "block";
        let sec = 5;
        let timer = setInterval(() => {
            sec--;
            document.getElementById("seconds").innerText = sec;
            if(sec <= 0) {
                clearInterval(timer);
                let btn = document.getElementById("closeAds");
                btn.disabled = false;
                btn.onclick = () => modal.style.display = "none";
            }
        }, 1000);
    }, 3000);
}

function showAuth() {
    let login = prompt("Логін:");
    if(login) alert("Привіт, " + login);
}

window.onscroll = () => {
    const btn = document.getElementById("toTop");
    if(btn) btn.style.display = (window.scrollY > 500) ? "block" : "none";
};

document.getElementById("toTop").onclick = () => window.scrollTo({top:0, behavior:"smooth"});