import React from 'react';
import CalendarPicker from '../CalendarPicker/index';

// Wrapper de compatibilidad sobre CalendarPicker: mantiene la ruta y el export
// público `CalendarComponent` con una única implementación compartida (edición
// manual, Mes/Año con SegmentedControl y avance continuo, minDate/maxDate, i18n,
// popover adaptativo en portal, inputVariant/selectedVariant y tematización completa).
const CustomDatePicker = (props) => <CalendarPicker {...props} />;

export default CustomDatePicker;
