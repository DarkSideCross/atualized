const totalTd = document.querySelector('.total');
const deliveryTd = document.querySelector('.delivery');
const withdrawTd = document.querySelector('.withdraw');
const deliveryTbody = document.querySelector("#tabela tbody");
const spanErrors = document.querySelector('#errors');
let option = 0;

function adicionarLinha (ordersDelivery) {
  ordersDelivery.forEach(orderDelivery => {
    const tr = document.createElement("tr");

    const idDelivery = orderDelivery?.id || '';
    const totalDelivery = orderDelivery?.total.toFixed(2) || '';
    const status = orderDelivery?.status || '';
    const fee = orderDelivery?.fee || '';
    const { is_ifood } = orderDelivery;

    tr.innerHTML = `
      <td class="id-delivery ${ is_ifood ? 'ifood' : '' }">${ idDelivery }</td>
      <td class="total-delivery">${ totalDelivery }</td>
      <td class="motoboy">N/A</td>
      <td class="status">${ status }</td>
      <td class="fee">${ fee }</td>
    `; 

    const statusTd = tr.querySelector('.status');
    statusTd.addEventListener('click', updateStatus);

    const motoboyTd = tr.querySelector('.motoboy');
    motoboyTd.addEventListener('click', listenerMotoboy);
    
    deliveryTbody.appendChild(tr);
  })
}

async function updateMotoboy (id, motoboy) {
  await fetch('/motoboy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id, motoboy })
  });
}

async function keydownListenerMotoboy (evt) {
  const key = evt.key.toLowerCase();
  const { ctrlKey } = evt;
  const tdSelected = document.querySelector('.selected');
  const id = Number(tdSelected.parentNode.querySelector('.id-delivery').innerText);
  const motoboy = tdSelected.innerText; 

  if (key === 'r' && ctrlKey) return;

  if (key === 'backspace' && ctrlKey) {
    tdSelected.innerText = '';
    return;
  }

  if (key === 'backspace') {
    tdSelected.innerText = tdSelected.innerText.slice(0, -1);
    return;
  }

  const motoboysTds = [...document.querySelectorAll('.motoboy')];
  const currentMotoboyIndex = motoboysTds.findIndex((motoboyTd) => {
    return motoboyTd.classList.contains('selected');
  });

  if (key === 'arrowup' ) {
    evt.preventDefault();
    await updateMotoboy(id, motoboy);
    const previousMotoboyTd = motoboysTds[currentMotoboyIndex-1];

    if (currentMotoboyIndex -1 === -1) return;

    previousMotoboyTd.classList.add('selected');
    tdSelected.classList.remove('selected');
  }

  if (key === 'enter' || key === 'arrowdown') {
    evt.preventDefault();
    await updateMotoboy(id, motoboy);
    const nextMotoboyTd = motoboysTds[currentMotoboyIndex+1];

    if (currentMotoboyIndex +1 === motoboysTds.length) return;

    nextMotoboyTd.classList.add('selected');
    tdSelected.classList.remove('selected');
  }

  if (key.length > 1 || tdSelected.innerText.length > 8) return;
  tdSelected.innerText += key;
}

const es = new EventSource("/update-orders");
es.addEventListener('tick', (e) => {
  const newOrdersDelivery = JSON.parse(e.data);

  adicionarLinha(newOrdersDelivery);
});
  
async function updateStatus () {
  const id = Number(this.parentNode.querySelector('.id-delivery').innerText);

  console.log(id);

  const response = await fetch('/update-status', {
    headers: {
      'Content-Type': 'application/json'
    },
    method: 'POST',
    body: JSON.stringify({ id }),
  });

  const { status } = await response.json(); 

  this.innerText = status;
}

document.addEventListener('DOMContentLoaded', () => {
  const statusTds = [...document.querySelectorAll('.status')];
  statusTds.forEach(statsuTd => {
    statsuTd.addEventListener('click', updateStatus);
  })
  const motoboyTds = [...document.querySelectorAll('.motoboy')];
  motoboyTds.forEach(motoboyTd => {
    motoboyTd.addEventListener('click', function (event) {
      event.stopPropagation();

      if (this.classList.contains('selected')) return;

      const tdSelected = document.querySelector('.selected');

      if (tdSelected) {
        tdSelected.classList.remove('selected');
        document.removeEventListener('keydown', keydownListenerMotoboy);
      }

      this.classList.add('selected');
      document.addEventListener('keydown', keydownListenerMotoboy);
    })
  })

  document.addEventListener('click', async (event) => {
    const tdSelected = document.querySelector('.selected'); 

    if (!tdSelected) return;

    const id = Number(tdSelected.parentNode.querySelector('.id-delivery').innerText);
    const motoboy = tdSelected.innerText;
    
    tdSelected.classList.remove('selected');
    document.removeEventListener('keydown', keydownListenerMotoboy);
    await updateMotoboy(id, motoboy);
  })
});