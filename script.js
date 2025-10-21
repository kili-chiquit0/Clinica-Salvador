// =============================
// SISTEMA CLÍNICA SALVADOR
// =============================
let citas = [];

// Esperar que el documento cargue completamente
window.onload = function () {
  const form = document.getElementById("appointmentForm");
  const btnGuardar = document.getElementById("btnGuardar");
  const tablaBody = document.querySelector("#tablaCitas tbody");

  // Cargar citas guardadas desde localStorage
  if (localStorage.getItem("citas")) {
    citas = JSON.parse(localStorage.getItem("citas"));
    mostrarCitas();
  }

  // ===== Registrar o actualizar cita =====
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const paciente = document.getElementById("paciente").value.trim();
    const medico = document.getElementById("medico").value;
    const fecha = document.getElementById("fecha").value;
    const hora = document.getElementById("hora").value;
    const editIndex = document.getElementById("editIndex").value;

    if (!paciente || !medico || !fecha || !hora) {
      mostrarMensaje("❌ Por favor complete todos los campos.", "error");
      return;
    }

    // Validar conflicto (mismo médico, fecha y hora)
    const conflicto = citas.some(
      (c, i) => c.medico === medico && c.fecha === fecha && c.hora === hora && i != editIndex
    );
    if (conflicto) {
      mostrarMensaje("⚠️ Ese médico ya tiene una cita en ese horario.", "error");
      return;
    }

    const nuevaCita = { paciente, medico, fecha, hora };

    if (editIndex === "") {
      citas.push(nuevaCita);
      mostrarMensaje("✅ Cita registrada correctamente.", "success");
    } else {
      citas[editIndex] = nuevaCita;
      mostrarMensaje("✏️ Cita actualizada correctamente.", "info");
      btnGuardar.textContent = "Registrar Cita";
      document.getElementById("editIndex").value = "";
    }

    guardarLocal();
    mostrarCitas();
    form.reset();
  });

  // ===== Mostrar citas =====
  function mostrarCitas(filtro = "") {
    tablaBody.innerHTML = "";

    const filtradas = citas.filter(
      (c) =>
        c.paciente.toLowerCase().includes(filtro.toLowerCase()) ||
        c.medico.toLowerCase().includes(filtro.toLowerCase())
    );

    filtradas.forEach((cita, index) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${cita.paciente}</td>
        <td>${cita.medico}</td>
        <td>${cita.fecha}</td>
        <td>${cita.hora}</td>
        <td>
          <button class="action-btn edit-btn" data-index="${index}">Editar</button>
          <button class="action-btn delete-btn" data-index="${index}">Eliminar</button>
        </td>
      `;
      tablaBody.appendChild(fila);
    });
  }

  // ===== Delegar eventos de los botones Editar / Eliminar =====
  tablaBody.addEventListener("click", (e) => {
    if (e.target.classList.contains("edit-btn")) {
      const index = e.target.dataset.index;
      editarCita(index);
    } else if (e.target.classList.contains("delete-btn")) {
      const index = e.target.dataset.index;
      eliminarCita(index);
    }
  });

  // ===== Editar cita =====
  function editarCita(index) {
    const cita = citas[index];
    document.getElementById("paciente").value = cita.paciente;
    document.getElementById("medico").value = cita.medico;
    document.getElementById("fecha").value = cita.fecha;
    document.getElementById("hora").value = cita.hora;
    document.getElementById("editIndex").value = index;
    btnGuardar.textContent = "Actualizar Cita";
  }

  // ===== Eliminar cita =====
  function eliminarCita(index) {
    if (confirm("¿Desea eliminar esta cita?")) {
      citas.splice(index, 1);
      guardarLocal();
      mostrarCitas();
      mostrarMensaje("🗑️ Cita eliminada correctamente.", "info");
    }
  }

  // ===== Guardar en localStorage =====
  function guardarLocal() {
    localStorage.setItem("citas", JSON.stringify(citas));
  }

  // ===== Buscador dinámico =====
  const buscador = document.createElement("input");
  buscador.type = "text";
  buscador.placeholder = "🔍 Buscar por paciente o médico...";
  buscador.classList.add("search-input");
  document.querySelector(".table-section").prepend(buscador);

  buscador.addEventListener("input", (e) => {
    mostrarCitas(e.target.value);
  });

  // ===== Botón exportar a CSV =====
  const btnExportar = document.createElement("button");
  btnExportar.textContent = "📤 Exportar a CSV";
  btnExportar.classList.add("btn");
  document.querySelector(".table-section").appendChild(btnExportar);

  btnExportar.addEventListener("click", function () {
    if (citas.length === 0) {
      mostrarMensaje("⚠️ No hay citas para exportar.", "error");
      return;
    }

    let csv = "Paciente,Médico,Fecha,Hora\n";
    citas.forEach((c) => {
      csv += `${c.paciente},${c.medico},${c.fecha},${c.hora}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "citas_clinica_salvador.csv";
    link.click();

    mostrarMensaje("✅ Archivo CSV exportado correctamente.", "success");
  });

  // ===== Mostrar mensajes flotantes =====
  const divMsg = document.createElement("div");
  divMsg.id = "mensaje";
  document.body.appendChild(divMsg);

  function mostrarMensaje(texto, tipo) {
    divMsg.textContent = texto;
    divMsg.className = tipo;
    divMsg.style.display = "block";
    setTimeout(() => {
      divMsg.style.display = "none";
    }, 2500);
  }
};