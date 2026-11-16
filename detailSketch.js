// variabile per i dati 
let data;

// variabile per l'id del fiume selezionato
let selectedRiverId;

// margini e posizioni
let margine = 40;
let inizioY = 140;

async function setup() {
  // caricamento dati i dati
  data = await loadTable("assets/rivers.csv", ",", "header");

  let params = getURLParams();

  // l'id del fiume selezionato
  selectedRiverId = params.id;

  createCanvas(windowWidth, windowHeight);
}

function draw() {
  background(255);

  let row = data.findRow(selectedRiverId, "id");

  if (row) {
    // estrazione dei dati dalla riga
    let nome = row.get("name");
    let paesi = row.get("countries");
    let continente = row.get("continent");
    let sfocia = row.get("outflow");
    let lunghezza = int(row.get("length"));
    let area = int(row.get("area"));
    let portata = int(row.get("discharge"));
    let affluenti = int(row.get("tributaries"));
    let tempMin = float(row.get("min_temp"));
    let tempMax = float(row.get("max_temp"));
    let tempMedia = float(row.get("avg_temp"));

    // colore del continente
    let r = 100;
    let g = 100;
    let b = 100;
    if (continente === "North America") {
      r = 0; g = 112; b = 255;
    } else if (continente === "South America") {
      r = 64; g = 224; b = 208;
    } else if (continente === "Africa") {
      r = 114; g = 9; b = 183;
    } else if (continente === "Europe") {
      r = 72; g = 202; b = 228;
    } else if (continente === "Asia") {
      r = 0; g = 119; b = 182;
    } else if (continente === "Australia" || continente === "Oceania") {
      r = 0; g = 75; b = 85;
    }

    // proporzioni tra fiumi >> quindi c'è sempre la grandezza massima
    let maxLength = 0;
    let maxArea = 0;
    let maxPortata = 0;
    for (let i = 0; i < data.getRowCount(); i++) {
      if (data.getNum(i, "length") > maxLength) {
        maxLength = data.getNum(i, "length");
      }
      if (data.getNum(i, "area") > maxArea) {
        maxArea = data.getNum(i, "area");
      }
      if (data.getNum(i, "discharge") > maxPortata) {
        maxPortata = data.getNum(i, "discharge");
      }
    }

    // metriche visive del glifo
    let sinistraW = width * 0.46 - margine;
    let sinistraH = height - inizioY - 40;
    let lato = sinistraW;
    if (sinistraH < lato) {
      lato = sinistraH;
    }
    let s = lato / 48;
    let cx = margine + sinistraW / 2;
    let cy = inizioY + sinistraH / 2;

    let d = map(lunghezza, 0, maxLength, 10, 42) * s;
    let sp = map(area, 0, maxArea, 1.2, 6) * s;
    let alfa = map(tempMedia, -10, 30, 30, 220);

    // posizione della colonna di destra
    let colonnaX = width * 0.52;
    let colonnaW = width - colonnaX - margine;

    // titolo
    fill(20);
    noStroke();
    textAlign(LEFT, TOP);
    textStyle(BOLD);
    textSize(28);
    text(nome, margine, 20, width - 280);

    // sottotitolo
    textStyle(NORMAL);
    textSize(14);
    fill(60);
    text(continente + "  |  " + paesi, margine, 95, width - 280);

    // cerchio di riferimento
    noFill();
    stroke(215);
    circle(cx, cy, 42 * s);
    noStroke();

    // anello: diametro
    fill(r, g, b);
    circle(cx, cy, d + sp);
    fill(255);
    circle(cx, cy, d - sp);

    // nucleo
    fill(r, g, b, alfa);
    circle(cx, cy, d - sp);

    // valori al centro, solo se il glifo è abbastanza grande
    if (d - sp > 150) {
      fill(20);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);
      textSize(26);
      text(lunghezza + " km", cx, cy - 12);
      textStyle(NORMAL);
      textSize(14);
      text(area + " km² di bacino", cx, cy + 16);
    }

    // legenda
    textAlign(LEFT, TOP);
    textSize(15);
    textStyle(BOLD);
    fill(20);
    text("LEGENDA E METRICHE:", colonnaX, inizioY);

    textStyle(NORMAL);
    textSize(13);
    fill(50);
    text("• Diametro dell'anello: lunghezza (" + lunghezza + " km)", colonnaX, inizioY + 24);
    text("• Cerchio grigio: il fiume più lungo (" + maxLength + " km)", colonnaX, inizioY + 44);
    text("• Spessore dell'anello: area del bacino (" + area + " km²)", colonnaX, inizioY + 64);
    text("• Intensità del nucleo: temperatura media (" + tempMedia + " °C)", colonnaX, inizioY + 84);
    text("• Cerchi piccoli: 1 cerchio = 1 affluente", colonnaX, inizioY + 104);

    // temperatura
    let tY = inizioY + 140;
    textSize(15);
    textStyle(BOLD);
    fill(20);
    text("TEMPERATURA", colonnaX, tY);

    let xMin = map(tempMin, -30, 40, colonnaX, colonnaX + colonnaW);
    let xMax = map(tempMax, -30, 40, colonnaX, colonnaX + colonnaW);
    fill(235);
    rect(colonnaX, tY + 28, colonnaW, 14);
    fill(r, g, b);
    rect(xMin, tY + 28, xMax - xMin, 14);

    textStyle(NORMAL);
    textSize(13);
    fill(50);
    text("minima " + tempMin + " °C  |  media " + tempMedia + " °C  |  massima " + tempMax + " °C", colonnaX, tY + 50);

    // portata
    let qY = tY + 90;
    textSize(15);
    textStyle(BOLD);
    fill(20);
    text("PORTATA", colonnaX, qY);

    let qW = map(portata, 0, maxPortata, 0, colonnaW);
    if (qW < 2) {
      qW = 2;
    }
    fill(235);
    rect(colonnaX, qY + 28, colonnaW, 14);
    fill(r, g, b);
    rect(colonnaX, qY + 28, qW, 14);

    textStyle(NORMAL);
    textSize(13);
    fill(50);
    text(portata + " m³/s (massima: " + maxPortata + " m³/s)  |  sfocia in: " + sfocia, colonnaX, qY + 50);

    // affluenti
    let aY = qY + 90;
    textSize(15);
    textStyle(BOLD);
    fill(20);
    text("AFFLUENTI (" + affluenti + ")", colonnaX, aY);

    let posX = colonnaX + 2;
    let posY = aY + 32;
    fill(r, g, b);
    for (let i = 0; i < affluenti; i++) {
      // va a capo quando il cerchio uscirebbe dalla colonna
      if (posX > colonnaX + colonnaW - 4) {
        posX = colonnaX + 2;
        posY += 5;
      }
      circle(posX, posY, 4);
      posX += 5;
    }

    // pulsante per tornare alla pagina d'insieme
    if (mouseX > width - 200 && mouseX < width - 40 && mouseY > 30 && mouseY < 64) {
      cursor(HAND);
    } else {
      cursor(ARROW);
    }
    fill(255);
    stroke(150);
    rect(width - 200, 30, 160, 34);

    noStroke();
    fill(20);
    textStyle(NORMAL);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("← Torna ai fiumi", width - 120, 47);
  }
}

function mousePressed() {
  // se clicco sul pulsante, torno alla pagina d'insieme
  if (mouseX > width - 200 && mouseX < width - 40 && mouseY > 30 && mouseY < 64) {
    window.location.href = "index.html";
  }
}