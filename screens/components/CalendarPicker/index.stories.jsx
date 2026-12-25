import React, { useState } from 'react';
import { format } from 'date-fns';
import { CalendarDays, Plus } from 'lucide-react';
import CalendarPicker from './index';
import Button from '../Button/index';
import Text from '../Text/index';

export default {
  title: 'Components/CalendarPicker',
  component: CalendarPicker,
};

const MOCK_EVENTS = {
  '2026-10-08': [{ label: 'Control Ana Torres', color: '#0ea5e9' }],
  '2026-10-16': [
    { label: 'Turno Carlos Ruiz', color: '#f97316' },
    { label: 'Turno Laura Pérez', color: '#6366f1' },
  ],
  '2026-10-22': [{ label: 'Cirugía programada', color: '#ef4444' }],
};

export const Default = {
  args: {
    label: 'Fecha de nacimiento',
    name: 'birthDate',
    value: '',
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const WithValue = {
  args: {
    label: 'Fecha de la cita',
    name: 'appointmentDate',
    value: '2024-06-15',
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const Required = {
  args: {
    label: 'Fecha requerida',
    name: 'requiredDate',
    value: '',
    required: true,
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const Disabled = {
  args: {
    label: 'Fecha bloqueada',
    name: 'disabledDate',
    value: '2024-01-01',
    disabled: true,
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const Range = {
  args: {
    label: 'Rango de estadía',
    name: 'stayRange',
    range: true,
    value: { start: '', end: '' },
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const RangeWithValue = {
  args: {
    label: 'Período de licencia',
    name: 'licenseRange',
    range: true,
    value: { start: '2024-06-10', end: '2024-06-18' },
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// Sin `showFooter`, el popover no muestra el footer con Borrar/Hoy (default
// false) — solo el grid de días. Útil cuando el consumidor ya tiene sus
// propios controles de limpiar/ir a hoy fuera del calendario.
export const WithoutFooter = {
  args: {
    label: 'Fecha de la cita',
    name: 'noFooterDate',
    value: '2024-06-15',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const Inline = {
  args: {
    name: 'agendaDate',
    variant: 'inline',
    value: '2024-06-15',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const InlineRange = {
  args: {
    name: 'agendaRange',
    variant: 'inline',
    range: true,
    value: { start: '2024-06-10', end: '2024-06-18' },
    onChange: (e) => console.log('changed', e.target.value),
  },
};

export const InlineCustomColor = {
  args: {
    name: 'agendaCustomColor',
    variant: 'inline',
    value: '2024-06-15',
    selectedColor: '#f97316',
    accentColor: '#f97316',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// Caso real de agenda de citas: cada celda muestra sus eventos (chips) y un
// botón "+" para agregar uno nuevo, vía el slot `renderDay`. Los chips cortan
// la propagación del click para no disparar también la selección del día
// (onDayClick del CalendarPicker). El botón "Agregar" solo se muestra al
// hacer hover de la celda (clase `.addEventTrigger` de abajo, scoped a esta
// story) para no ensuciar visualmente los días sin eventos.
export const InlineWithEvents = {
  args: {
    name: 'agendaWithEvents',
    variant: 'inline',
    value: '2026-10-20',
    onChange: (e) => console.log('changed', e.target.value),
    renderDay: (day) => {
      const key = format(day, 'yyyy-MM-dd');
      const events = MOCK_EVENTS[key] || [];

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%' }}>
          {events.map((event, index) => (
            <Button
              key={index}
              variant="primary"
              size="small"
              color={event.color}
              onClick={(e) => {
                e.stopPropagation();
                console.log('abrir evento', event.label);
              }}
              style={{
                fontSize: '0.68rem',
                lineHeight: 1.2,
                justifyContent: 'flex-start',
                padding: '3px 6px',
                minWidth: 0,
                width: '100%',
                borderRadius: '4px',
                boxShadow: 'none',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'block',
              }}
            >
              {event.label}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="small"
            icon={Plus}
            color="inherit"
            onClick={(e) => {
              e.stopPropagation();
              console.log('agregar evento el', key);
            }}
            className="addEventTrigger"
            style={{ alignSelf: 'flex-start', fontSize: '0.68rem', padding: '2px 4px', minWidth: 0, opacity: 0 }}
          >
            Agregar
          </Button>
        </div>
      );
    },
  },
  decorators: [
    (Story) => (
      <>
        <style>{`
          .addEventTrigger { transition: opacity 0.1s ease; }
          [class*="dayCell"]:hover .addEventTrigger { opacity: 1 !important; }
        `}</style>
        <Story />
      </>
    ),
  ],
};

// Feriados/efemérides oficiales de Argentina (date-holidays) + fases lunares
// por día, ambos activados por prop sin tocar nada de UI a mano.
export const InlineWithHolidaysAndMoonPhases = {
  args: {
    name: 'agendaHolidays',
    variant: 'inline',
    country: 'AR',
    showMoonPhases: true,
    value: '2026-10-20',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// `extraHolidays` combina efemérides que date-holidays no trae (ej. un día
// mundial puntual) con los feriados oficiales del país.
export const InlineWithCustomHolidays = {
  args: {
    name: 'agendaCustomHolidays',
    variant: 'inline',
    country: 'AR',
    extraHolidays: {
      '2026-10-14': 'Día Mundial de la Normalización',
      '2026-10-16': 'Día Mundial de la Alimentación',
    },
    value: '2026-10-20',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// El día con feriado/efeméride se marca con un borde de color (rojo por
// default vía `holidayBorderColor`, acá personalizado a violeta) — pasar el
// mouse sobre el nombre truncado o el ícono de luna abre un tooltip con el
// detalle completo (ModalTooltip, vía portal, no se corta por las celdas
// vecinas del grid).
export const InlineWithHolidayBorder = {
  args: {
    name: 'agendaHolidayBorder',
    variant: 'inline',
    country: 'AR',
    showMoonPhases: true,
    holidayBorderColor: '#8b5cf6',
    value: '2026-10-20',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// Mismo feriado/efeméride/fase lunar, pero en el popover chico (variant
// default). Acá no hay espacio para texto ni íconos visibles dentro del
// círculo de 36px: el feriado se marca con un anillo de color (sin cambiar
// el tamaño del día) y la fase lunar con un punto diminuto — el detalle
// completo (nombre del feriado, fase + fecha) solo se ve al hacer hover
// (ModalTooltip). Abrí el calendario (click en el input) para probarlo.
export const PopoverWithHolidaysAndMoonPhases = {
  args: {
    label: 'Fecha de la cita',
    name: 'popoverHolidays',
    country: 'AR',
    showMoonPhases: true,
    showFooter: true,
    value: '2026-10-20',
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// Repro del bug: el dropdown del Selector de "Mes"/"Año" (MUI Autocomplete)
// se renderiza en un Popper vía portal a document.body, fuera del wrapper del
// CalendarPicker. El listener de "click afuera" no lo contemplaba, así que
// elegir una opción de esa lista cerraba todo el calendario en el mismo
// click, antes de poder confirmar la selección de fecha.
//
// Pasos para verificar manualmente en Storybook:
// 1. Click en el input para abrir el popover.
// 2. Click en "Octubre 2026" (el título del mes) para mostrar los selectores.
// 3. Abrir el dropdown de "Año" y elegir, por ej., 2010.
// 4. El calendario debe seguir abierto y mostrar los selectores con el año ya
//    cambiado a 2010 — no debe cerrarse solo por elegir la opción.
// 5. Clickear un día del mes mostrado: ahí sí se confirma la fecha y se
//    cierra el popover.
export const PopoverYearSelectorDoesNotCloseCalendar = {
  args: {
    label: 'Fecha de nacimiento',
    name: 'birthDateYearSelectorRepro',
    value: '',
    showFooter: true,
    onChange: (e) => console.log('changed', e.target.value),
  },
};

// Cuando "Hoy" cae fuera de `maxDate`, el calendario abre directamente en `maxDate`,
// deshabilita el botón "Hoy" y restringe días, meses y años posteriores a `maxDate`.
export const WithMaxDateOpensAtMax = {
  render: () => {
    const [val, setVal] = useState('');
    return (
      <div style={{ maxWidth: 320 }}>
        <CalendarPicker
          label="Fecha máxima (solo hasta 2008)"
          name="maxDateDemo"
          value={val}
          maxDate="2008-06-15"
          showFooter
          required
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

export const WithMinAndMaxDateBounds = {
  render: () => {
    const [val, setVal] = useState('');
    return (
      <div style={{ maxWidth: 320 }}>
        <CalendarPicker
          label="Rango permitido (mar–may 2026)"
          name="minMaxDateDemo"
          value={val}
          minDate="2026-03-10"
          maxDate="2026-05-20"
          showFooter
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

export const InlineWithMinAndMaxDate = {
  render: () => {
    const [val, setVal] = useState('2026-04-15');
    return (
      <CalendarPicker
        variant="inline"
        name="inlineMinMaxDemo"
        value={val}
        minDate="2026-04-05"
        maxDate="2026-04-25"
        onChange={(e) => setVal(e.target.value)}
      />
    );
  },
};

// Muestra los botones Mes/Año en el encabezado (manteniendo presionadas las flechas
// avanza continuamente) y el footer oculto por defecto (`showFooter={false}`).
export const MonthYearNavigationWithoutFooter = {
  render: () => {
    const [val, setVal] = useState('2026-06-15');
    return (
      <div style={{ maxWidth: 320 }}>
        <CalendarPicker
          label="Fecha (navegación Mes / Año)"
          name="monthYearNavDemo"
          value={val}
          defaultOpen
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

// Calendario completamente traducido a otro idioma usando las props de arrays y labels.
export const CustomLanguageEnglish = {
  render: () => {
    const [val, setVal] = useState('2026-06-15');
    return (
      <div style={{ maxWidth: 320 }}>
        <CalendarPicker
          label="Event date"
          name="englishCalendarDemo"
          value={val}
          defaultOpen
          showFooter
          weekStartsOn={0}
          dateFormat="MM/dd/yyyy"
          months={[
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December',
          ]}
          weekdays={['S', 'M', 'T', 'W', 'T', 'F', 'S']}
          weekdaysAbbr={['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}
          labels={{
            month: 'Month',
            year: 'Year',
            clear: 'Clear',
            today: 'Today',
            confirm: 'Confirm',
            rangeStart: 'Select start date',
            rangeEnd: 'Select end date',
            placeholder: 'mm/dd/yyyy',
            rangePlaceholder: 'mm/dd/yyyy – mm/dd/yyyy',
            prevMonth: 'Previous month',
            nextMonth: 'Next month',
            prevYear: 'Previous year',
            nextYear: 'Next year',
          }}
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

// Prueba el posicionamiento adaptativo en bordes inferiores, laterales y dentro
// de un contenedor con overflow: hidden: el popover se abre arriba, a un lado o
// flotando dentro del viewport sin recortarse.
export const ViewportEdgeAdaptation = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const [values, setValues] = useState({
      topRight: '',
      middleRight: '',
      bottomLeft: '',
      bottomRight: '',
      clipped: '',
    });
    const update = (key) => (e) => setValues((prev) => ({ ...prev, [key]: e.target.value }));

    return (
      <div
        style={{
          position: 'relative',
          width: '100vw',
          height: '100vh',
          minHeight: '460px',
          background: '#f8fafc',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ position: 'absolute', top: 16, right: 16, width: 220 }}>
          <CalendarPicker
            label="Esquina superior derecha"
            name="edgeTopRight"
            value={values.topRight}
            onChange={update('topRight')}
          />
        </div>

        <div style={{ position: 'absolute', top: '45%', right: 16, width: 220 }}>
          <CalendarPicker
            label="Borde derecho medio"
            name="edgeMiddleRight"
            value={values.middleRight}
            onChange={update('middleRight')}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            width: 260,
            padding: 16,
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            overflow: 'hidden',
          }}
        >
          <CalendarPicker
            label="Dentro de overflow: hidden"
            name="edgeClipped"
            value={values.clipped}
            onChange={update('clipped')}
          />
        </div>

        <div style={{ position: 'absolute', bottom: 16, left: 16, width: 220 }}>
          <CalendarPicker
            label="Borde inferior izquierdo"
            name="edgeBottomLeft"
            value={values.bottomLeft}
            onChange={update('bottomLeft')}
          />
        </div>

        <div style={{ position: 'absolute', bottom: 16, right: 16, width: 220 }}>
          <CalendarPicker
            label="Esquina inferior derecha"
            name="edgeBottomRight"
            value={values.bottomRight}
            onChange={update('bottomRight')}
          />
        </div>
      </div>
    );
  },
};

// Personalización completa de colores en modo popover (tema oscuro): fondo,
// borde exterior, botones, SegmentedControl, encabezados, días e input disparador.
export const PopoverCustomThemeDark = {
  render: () => {
    const [val, setVal] = useState('2026-06-15');
    return (
      <div style={{ maxWidth: 320, padding: '1rem', background: '#020617', borderRadius: 16 }}>
        <CalendarPicker
          label="Fecha programada"
          name="darkPopoverDemo"
          value={val}
          defaultOpen
          showFooter
          bgColor="#0f172a"
          borderColor="#334155"
          textColor="#f8fafc"
          headerTextColor="#f8fafc"
          mutedColor="#94a3b8"
          mutedBgColor="#1e293b"
          hoverColor="#1e293b"
          weekdayBgColor="#1e293b"
          weekdayColor="#cbd5e1"
          dayTextColor="#e2e8f0"
          dayHoverTextColor="#ffffff"
          otherMonthColor="#475569"
          accentColor="#38bdf8"
          selectedColor="#0284c7"
          selectedTextColor="#ffffff"
          todayColor="#38bdf8"
          todayBgColor="rgba(56, 189, 248, 0.16)"
          navButtonColor="#cbd5e1"
          navButtonBgColor="#1e293b"
          navButtonHoverBgColor="#334155"
          segmentedBgColor="#1e293b"
          segmentedActiveBgColor="#0f172a"
          segmentedActiveBorderColor="#38bdf8"
          segmentedTextColor="#94a3b8"
          segmentedHoverTextColor="#e2e8f0"
          segmentedActiveTextColor="#38bdf8"
          segmentedRippleColor="rgba(56, 189, 248, 0.3)"
          clearButtonColor="#94a3b8"
          todayButtonColor="#38bdf8"
          footerBorderColor="#1e293b"
          iconColor="#38bdf8"
          inputBgColor="#0f172a"
          inputTextColor="#f8fafc"
          inputBorderColor="#334155"
          inputLabelColor="#94a3b8"
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

// Personalización completa de colores en modo inline (agenda) con paleta propia
// para botones, opciones Mes/Año y selección de rango.
export const InlineCustomTheme = {
  render: () => {
    const [val, setVal] = useState({ start: '2026-06-10', end: '2026-06-18' });
    return (
      <CalendarPicker
        variant="inline"
        name="inlineCustomThemeDemo"
        range
        value={val}
        bgColor="#fdfaf6"
        borderColor="#e7d7c1"
        textColor="#3b2f2f"
        headerTextColor="#2d1e17"
        mutedColor="#8c735b"
        mutedBgColor="#f5ede3"
        hoverColor="#f7efe5"
        weekdayBgColor="#f2e6d8"
        weekdayColor="#5c4332"
        dayTextColor="#3b2f2f"
        accentColor="#b45309"
        selectedColor="#b45309"
        rangeBgColor="rgba(180, 83, 9, 0.14)"
        todayColor="#92400e"
        todayBgColor="rgba(180, 83, 9, 0.15)"
        navButtonColor="#5c4332"
        navButtonBgColor="#f5ede3"
        navButtonHoverBgColor="#eadbc8"
        todayButtonColor="#b45309"
        segmentedBgColor="#f2e6d8"
        segmentedActiveBgColor="#ffffff"
        segmentedActiveBorderColor="#d6bfa0"
        segmentedTextColor="#785a44"
        segmentedActiveTextColor="#b45309"
        segmentedRippleColor="rgba(180, 83, 9, 0.24)"
        onChange={(e) => setVal(e.target.value)}
      />
    );
  },
};

// Edición manual de fecha (escribir directo dd/mm/aaaa o elegir del calendario),
// variante `inputVariant="underline"` (sin caja) y día seleccionado en estilo `outline`.
export const EditableAndOutlineSelection = {
  render: () => {
    const [outlinedVal, setOutlinedVal] = useState('2026-06-15');
    const [underlineVal, setUnderlineVal] = useState('2026-06-20');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        <div style={{ width: 280 }}>
          <CalendarPicker
            label="Editable + selección outline"
            name="editableOutlineDemo"
            value={outlinedVal}
            selectedVariant="outline"
            defaultOpen
            onChange={(e) => setOutlinedVal(e.target.value)}
          />
        </div>
        <div style={{ width: 280 }}>
          <CalendarPicker
            label="Input sin caja (underline)"
            name="underlineEditableDemo"
            value={underlineVal}
            inputVariant="underline"
            selectedVariant="outline"
            lineColor="#94a3b8"
            lineFocusColor="#6366f1"
            onChange={(e) => setUnderlineVal(e.target.value)}
          />
        </div>
      </div>
    );
  },
};

// Disparadores personalizados en lugar del TextField: botón outline, botón circular
// con ícono, render-prop reactivo y control externo con open / onOpenChange.
export const CustomTriggers = {
  render: () => {
    const [dateA, setDateA] = useState('2026-06-15');
    const [dateB, setDateB] = useState('');
    const [dateC, setDateC] = useState('2026-06-20');
    const [controlledOpen, setControlledOpen] = useState(false);

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
        <CalendarPicker
          name="triggerOutlineBtn"
          value={dateA}
          onChange={(e) => setDateA(e.target.value)}
          trigger={
            <Button variant="outline" icon={CalendarDays}>
              {dateA || 'Elegir fecha'}
            </Button>
          }
        />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <CalendarPicker
            name="triggerIconBtn"
            value={dateB}
            onChange={(e) => setDateB(e.target.value)}
          >
            <Button variant="ghost" circle icon={CalendarDays} aria-label="Abrir calendario" />
          </CalendarPicker>
          <Text variant="caption">{dateB || 'Sin fecha'}</Text>
        </div>

        <CalendarPicker
          name="triggerRenderProp"
          value={dateC}
          open={controlledOpen}
          onOpenChange={setControlledOpen}
          onChange={(e) => setDateC(e.target.value)}
        >
          {({ toggle, displayText, isOpen }) => (
            <Button
              variant={isOpen ? 'primary' : 'outline'}
              icon={CalendarDays}
              onClick={toggle}
            >
              {displayText ? `Fecha: ${displayText}` : 'Seleccionar fecha'}
            </Button>
          )}
        </CalendarPicker>
      </div>
    );
  },
};

// Opciones superiores pasadas como JSON schema (título, ícono por nombre de Lucide,
// color semántico, selección múltiple con check y acción), replicando el patrón de
// filtro por tipo de fecha en tema oscuro.
export const TopOptionsDarkFilterSchema = {
  render: () => {
    const [rangeVal, setRangeVal] = useState({ start: '2026-12-25', end: '' });
    const [selectedTypes, setSelectedTypes] = useState(['caducidad', 'objetivo']);
    const [lastAction, setLastAction] = useState(null);

    const filterSchema = {
      title: 'Filtrar por tipo de fecha',
      selectionMode: 'multiple',
      showCheckIcon: true,
      divider: true,
      options: [
        {
          id: 'caducidad',
          label: 'Caducidad',
          icon: 'Hourglass',
          color: '#f59e0b',
          action: 'filter:caducidad',
          tooltip: 'Filtrar por fecha de caducidad',
        },
        {
          id: 'objetivo',
          label: 'Objetivo',
          icon: 'Target',
          color: '#60a5fa',
          action: 'filter:objetivo',
          tooltip: 'Filtrar por fecha objetivo',
        },
        {
          id: 'recordatorio',
          label: 'Recordatorio',
          icon: 'Bell',
          color: '#c084fc',
          action: 'filter:recordatorio',
        },
        {
          id: 'fecha_inicio',
          label: 'Fecha de inicio',
          icon: 'Calendar',
          color: '#34d399',
          action: 'filter:fecha_inicio',
        },
        {
          id: 'creado',
          label: 'Creado',
          icon: 'Timer',
          color: '#94a3b8',
          action: 'filter:creado',
        },
      ],
    };

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          padding: '1.5rem',
          minHeight: 540,
          background: '#0b0f17',
          borderRadius: 16,
          maxWidth: 680,
        }}
      >
        <CalendarPicker
          name="darkFilterSchema"
          range
          value={rangeVal}
          defaultOpen
          defaultTopOptionsOpen
          showFooter
          labels={{
            rangeStart: 'Seleccioná el rango o fecha',
            rangeEnd: 'Seleccioná la fecha de fin',
          }}
          topOptions={filterSchema}
          selectedTopOptions={selectedTypes}
          onTopOptionsChange={(next) => setSelectedTypes(next)}
          onTopOptionAction={(option, ctx) => {
            setLastAction(`${option.label} (${ctx.action}) -> ${ctx.selected ? 'activo' : 'inactivo'}`);
          }}
          bgColor="#131720"
          borderColor="#262e3d"
          textColor="#e2e8f0"
          headerTextColor="#f8fafc"
          mutedColor="#94a3b8"
          mutedBgColor="#1c2230"
          hoverColor="#232b3b"
          weekdayBgColor="transparent"
          weekdayColor="#94a3b8"
          dayTextColor="#e2e8f0"
          dayHoverTextColor="#ffffff"
          otherMonthColor="#475569"
          accentColor="#60a5fa"
          selectedColor="#2563eb"
          selectedTextColor="#ffffff"
          todayColor="#60a5fa"
          todayBgColor="rgba(96, 165, 250, 0.18)"
          navButtonColor="#cbd5e1"
          navButtonHoverBgColor="#232b3b"
          segmentedBgColor="#1a202e"
          segmentedBorderColor="#2a3345"
          segmentedActiveBgColor="#252e42"
          segmentedActiveBorderColor="#3b4963"
          segmentedTextColor="#94a3b8"
          segmentedHoverTextColor="#e2e8f0"
          segmentedActiveTextColor="#93c5fd"
          clearButtonColor="#94a3b8"
          todayButtonColor="#60a5fa"
          footerBorderColor="#1f2736"
          topOptionsPopoverBgColor="#131720"
          topOptionsPopoverBorderColor="#262e3d"
          topOptionsTriggerBgColor="#1c2230"
          topOptionsTriggerBorderColor="#2d3648"
          topOptionsTriggerTextColor="#e2e8f0"
          topOptionsTriggerIconColor="#cbd5e1"
          topOptionsTriggerHoverBgColor="#252d3e"
          topOptionsBadgeBgColor="rgba(96, 165, 250, 0.2)"
          topOptionsBadgeTextColor="#60a5fa"
          topOptionsCountBgColor="#1c2230"
          topOptionsCountTextColor="#cbd5e1"
          topOptionBgColor="#161b26"
          topOptionBorderColor="#2a3345"
          topOptionTextColor="#cbd5e1"
          topOptionIconColor="#94a3b8"
          topOptionHoverBgColor="#1f2737"
          topOptionHoverBorderColor="#3d4961"
          onChange={(e) => setRangeVal(e.target.value)}
        >
          {({ toggle, isOpen }) => (
            <Button
              variant={isOpen ? 'primary' : 'outline'}
              icon={CalendarDays}
              onClick={toggle}
            >
              Fechas ({selectedTypes.length})
            </Button>
          )}
        </CalendarPicker>

        <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
          <div>Activos: {selectedTypes.join(', ') || 'ninguno'}</div>
          {lastAction && <div>Última acción: {lastAction}</div>}
        </div>
      </div>
    );
  },
};

// Esquema estándar JSON Schema (`type: 'object'` + `properties`) en modo claro
// con visualización inline (chips visibles directamente arriba del calendario).
export const TopOptionsJsonSchemaStandard = {
  render: () => {
    const [val, setVal] = useState('2026-12-25');
    const jsonSchema = {
      title: 'Categorías de agenda',
      type: 'object',
      properties: {
        reuniones: {
          type: 'boolean',
          title: 'Reuniones',
          default: true,
          color: '#2563eb',
          icon: 'Users',
          action: 'toggle_meetings',
        },
        entregas: {
          type: 'boolean',
          title: 'Entregas',
          default: true,
          color: '#d97706',
          icon: 'Package',
          action: 'toggle_deliveries',
        },
        recordatorios: {
          type: 'boolean',
          title: 'Recordatorios',
          color: '#7c3aed',
          icon: 'Bell',
          action: 'toggle_reminders',
        },
      },
    };

    return (
      <div style={{ maxWidth: 320, minHeight: 490 }}>
        <CalendarPicker
          label="Fecha con JSON Schema estándar"
          name="standardJsonSchemaDemo"
          value={val}
          defaultOpen
          showFooter
          topOptions={jsonSchema}
          topOptionsDisplay="inline"
          topOptionsChipProps={{ style: { fontWeight: 600 } }}
          onTopOptionsChange={(next, meta) => console.log('topOptionsChange', next, meta)}
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

// Modo `selectionMode: 'action'` para accesos rápidos / presets con `dateValue`,
// `action` ejecutable y `closeOnClick`.
export const TopOptionsQuickActions = {
  render: () => {
    const [rangeVal, setRangeVal] = useState({ start: '', end: '' });
    const [status, setStatus] = useState('Elegí un acceso rápido o seleccioná en el calendario');

    const quickActionsSchema = {
      title: 'Accesos rápidos',
      selectionMode: 'action',
      options: [
        {
          id: 'today',
          label: 'Hoy',
          icon: 'Sparkles',
          color: '#2563eb',
          dateValue: 'today',
          action: 'preset:today',
        },
        {
          id: 'week',
          label: 'Fin de año',
          icon: 'CalendarRange',
          color: '#10b981',
          dateValue: { start: '2026-12-24', end: '2026-12-31' },
          action: 'preset:year_end',
        },
        {
          id: 'clear',
          label: 'Limpiar',
          icon: 'RotateCcw',
          color: '#ef4444',
          dateValue: '',
          action: 'preset:clear',
        },
      ],
    };

    return (
      <div style={{ maxWidth: 340, minHeight: 490, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <CalendarPicker
          label="Rango con accesos rápidos"
          name="quickActionsDemo"
          range
          value={rangeVal}
          defaultOpen
          showFooter
          topOptions={quickActionsSchema}
          onTopOptionAction={(option) => setStatus(`Acción ejecutada: ${option.label} (${option.action})`)}
          onChange={(e) => setRangeVal(e.target.value)}
        />
        <Text variant="caption">{status}</Text>
      </div>
    );
  },
};

// También funciona en modo `inline` (agenda grande) sobre el encabezado del mes.
export const InlineWithTopOptions = {
  render: () => {
    const [val, setVal] = useState('2026-12-25');
    return (
      <CalendarPicker
        variant="inline"
        name="inlineTopOptionsDemo"
        value={val}
        topOptions={{
          title: 'Filtrar eventos de la agenda',
          selectionMode: 'multiple',
          options: [
            { id: 'consultas', label: 'Consultas', icon: 'Stethoscope', color: '#0ea5e9', selected: true },
            { id: 'cirugias', label: 'Cirugías', icon: 'Activity', color: '#ef4444', selected: true },
            { id: 'vacunas', label: 'Vacunas', icon: 'Syringe', color: '#10b981' },
            { id: 'controles', label: 'Controles', icon: 'ClipboardCheck', color: '#f59e0b' },
          ],
        }}
        onChange={(e) => setVal(e.target.value)}
      />
    );
  },
};

// Popover lateral con 10 opciones: mantiene el título en una sola línea (sin saltos),
// activa buscador (`searchable: 'auto'`) y scrollea suavemente con `ScrollBar`
// reservando espacio para el thumb sin pisar los bordes de los chips.
export const TopOptionsManyItemsScrollable = {
  render: () => {
    const [rangeVal, setRangeVal] = useState({ start: '2026-12-25', end: '' });
    const [selectedTypes, setSelectedTypes] = useState(['caducidad', 'objetivo', 'entrega']);

    const tenOptionsSchema = {
      title: 'Filtrar por tipo de fecha',
      selectionMode: 'multiple',
      showCheckIcon: true,
      searchable: 'auto',
      searchPlaceholder: 'Buscar tipo de fecha...',
      options: [
        { id: 'caducidad', label: 'Caducidad', icon: 'Hourglass', color: '#f59e0b' },
        { id: 'objetivo', label: 'Objetivo', icon: 'Target', color: '#60a5fa' },
        { id: 'recordatorio', label: 'Recordatorio', icon: 'Bell', color: '#c084fc' },
        { id: 'fecha_inicio', label: 'Fecha de inicio', icon: 'Calendar', color: '#34d399' },
        { id: 'creado', label: 'Creado', icon: 'Timer', color: '#94a3b8' },
        { id: 'entrega', label: 'Entrega final', icon: 'Package', color: '#fb7185' },
        { id: 'revision', label: 'Revisión técnica', icon: 'ClipboardCheck', color: '#38bdf8' },
        { id: 'facturacion', label: 'Facturación', icon: 'Receipt', color: '#fbbf24' },
        { id: 'renovacion', label: 'Renovación', icon: 'RefreshCw', color: '#2dd4bf' },
        { id: 'cierre', label: 'Cierre de sprint', icon: 'Flag', color: '#a78bfa' },
      ],
    };

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          padding: '1.5rem',
          minHeight: 540,
          background: '#0b0f17',
          borderRadius: 16,
          maxWidth: 720,
        }}
      >
        <CalendarPicker
          name="tenOptionsFilterDemo"
          range
          value={rangeVal}
          defaultOpen
          defaultTopOptionsOpen
          showFooter
          topOptions={tenOptionsSchema}
          selectedTopOptions={selectedTypes}
          onTopOptionsChange={(next) => setSelectedTypes(next)}
          bgColor="#131720"
          borderColor="#262e3d"
          textColor="#e2e8f0"
          headerTextColor="#f8fafc"
          mutedColor="#94a3b8"
          mutedBgColor="#1c2230"
          hoverColor="#232b3b"
          weekdayBgColor="transparent"
          weekdayColor="#94a3b8"
          dayTextColor="#e2e8f0"
          dayHoverTextColor="#ffffff"
          otherMonthColor="#475569"
          accentColor="#60a5fa"
          selectedColor="#2563eb"
          selectedTextColor="#ffffff"
          todayColor="#60a5fa"
          todayBgColor="rgba(96, 165, 250, 0.18)"
          navButtonColor="#cbd5e1"
          navButtonHoverBgColor="#232b3b"
          segmentedBgColor="#1a202e"
          segmentedBorderColor="#2a3345"
          segmentedActiveBgColor="#252e42"
          segmentedActiveBorderColor="#3b4963"
          segmentedTextColor="#94a3b8"
          segmentedHoverTextColor="#e2e8f0"
          segmentedActiveTextColor="#93c5fd"
          clearButtonColor="#94a3b8"
          todayButtonColor="#60a5fa"
          footerBorderColor="#1f2736"
          topOptionsPopoverBgColor="#131720"
          topOptionsPopoverBorderColor="#262e3d"
          topOptionsTriggerBgColor="#1c2230"
          topOptionsTriggerBorderColor="#2d3648"
          topOptionsTriggerTextColor="#e2e8f0"
          topOptionsTriggerIconColor="#cbd5e1"
          topOptionsTriggerHoverBgColor="#252d3e"
          topOptionsBadgeBgColor="rgba(96, 165, 250, 0.2)"
          topOptionsBadgeTextColor="#60a5fa"
          topOptionsCountBgColor="#1c2230"
          topOptionsCountTextColor="#cbd5e1"
          topOptionBgColor="#161b26"
          topOptionBorderColor="#2a3345"
          topOptionTextColor="#cbd5e1"
          topOptionIconColor="#94a3b8"
          topOptionHoverBgColor="#1f2737"
          topOptionHoverBorderColor="#3d4961"
          onChange={(e) => setRangeVal(e.target.value)}
        >
          {({ toggle, isOpen }) => (
            <Button
              variant={isOpen ? 'primary' : 'outline'}
              icon={CalendarDays}
              onClick={toggle}
            >
              Fechas ({selectedTypes.length})
            </Button>
          )}
        </CalendarPicker>
      </div>
    );
  },
};
