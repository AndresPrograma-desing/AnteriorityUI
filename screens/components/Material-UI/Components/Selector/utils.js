export const normalizeVal = (val) =>
    String(val || '').toLowerCase().replace(/[_\s\/-]+/g, '');

// Ancho real (px) del texto con la fuente del body, medido con canvas. Fallback a una
// aproximación en ch si no hay DOM (SSR). Se usa para dimensionar el badge "flat" sin
// dejar espacio de más (ch sobrestima porque "0" es más ancho que la mayoría de letras).
let measureCanvas;
export const measureTextPx = (text, fontSizePx = 16) => {
    if (typeof document === 'undefined') return String(text).length * 0.6 * fontSizePx;
    try {
        measureCanvas = measureCanvas || document.createElement('canvas');
        const ctx = measureCanvas.getContext('2d');
        const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
        ctx.font = `${fontSizePx}px ${family}`;
        return ctx.measureText(String(text)).width;
    } catch {
        return String(text).length * 0.6 * fontSizePx;
    }
};

// Devuelve un finder que busca una opción por value exacto o normalizado (value o label).
export const createFindOption = (options) => (val) =>
    (val !== "" && val !== undefined && val !== null)
        ? options.find(opt =>
            String(opt.value) === String(val) ||
            normalizeVal(opt.value) === normalizeVal(val) ||
            normalizeVal(opt.label) === normalizeVal(val)
          ) || null
        : null;

const CHIP_FONT_SIZE_PX = 12;
const CHIP_BASE_CHROME_PX = 38; // padding horizontal + botón eliminar ×
const CHIP_GAP_PX = 4;
const MIN_SINGLE_CHIP_PX = 64;

export const estimateOptionChipWidth = (option, { dotSize = 8, iconSize = 14 } = {}) => {
    const labelWidth = measureTextPx(option?.label ?? '', CHIP_FONT_SIZE_PX);
    const dotExtra = option?.dotColor ? dotSize + 6 : 0;
    const iconExtra =
        option?.icon !== undefined && option?.icon !== null && option?.icon !== ''
            ? iconSize + 6
            : 0;
    return Math.ceil(labelWidth) + CHIP_BASE_CHROME_PX + dotExtra + iconExtra;
};

export const estimateOverflowChipWidth = (labelText) =>
    Math.ceil(measureTextPx(labelText, CHIP_FONT_SIZE_PX)) + 18;

/**
 * Calcula cuántos chips caben completos (sin encoger su tamaño) dentro de `availableWidth`.
 * Devuelve `{ visibleCount, hiddenCount, singleChipMaxWidth }`.
 */
export const computeMultiChipLayout = (
    selectedOptions,
    availableWidth,
    {
        maxVisibleChips,
        formatOverflowLabel = (count) => `+${count}`,
        dotSize = 8,
        iconSize = 14,
    } = {}
) => {
    const total = Array.isArray(selectedOptions) ? selectedOptions.length : 0;
    if (total === 0) {
        return { visibleCount: 0, hiddenCount: 0, singleChipMaxWidth: undefined };
    }

    const hardCap =
        typeof maxVisibleChips === 'number' && maxVisibleChips >= 0
            ? Math.min(total, maxVisibleChips)
            : total;

    // Sin ancho medido aún (primer render SSR / antes de ResizeObserver): respetar solo maxVisibleChips.
    if (!availableWidth || availableWidth <= 0) {
        return {
            visibleCount: hardCap,
            hiddenCount: total - hardCap,
            singleChipMaxWidth: undefined,
        };
    }

    const chipWidths = selectedOptions.map((opt) =>
        estimateOptionChipWidth(opt, { dotSize, iconSize })
    );

    // 1. Verificar si todos los chips (hasta `hardCap`) caben sin necesidad de `+X`.
    if (hardCap === total) {
        const totalWidth =
            chipWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, total - 1) * CHIP_GAP_PX;
        if (totalWidth <= availableWidth) {
            return { visibleCount: total, hiddenCount: 0, singleChipMaxWidth: undefined };
        }
    }

    // 2. Si no caben todos, reservar el ancho del badge `+X` y sumar tantos chips completos como entren.
    let visibleCount = 0;
    let usedWidth = 0;
    for (let i = 0; i < hardCap; i += 1) {
        const remainingIfStopHere = total - (i + 1);
        const overflowWidth =
            remainingIfStopHere > 0
                ? estimateOverflowChipWidth(formatOverflowLabel(remainingIfStopHere)) + CHIP_GAP_PX
                : 0;
        const nextUsed = usedWidth + (i > 0 ? CHIP_GAP_PX : 0) + chipWidths[i];

        if (nextUsed + overflowWidth <= availableWidth) {
            usedWidth = nextUsed;
            visibleCount = i + 1;
        } else {
            break;
        }
    }

    // 3. Caso extremo: si ni el primer chip cabe entero junto a `+X`, mostrar 1 chip con
    // ellipsis (si hay espacio mínimo legible) o solo `+N` si el contenedor es muy estrecho.
    if (visibleCount === 0 && hardCap > 0) {
        const hiddenIfOne = total - 1;
        const overflowWidth =
            hiddenIfOne > 0
                ? estimateOverflowChipWidth(formatOverflowLabel(hiddenIfOne)) + CHIP_GAP_PX
                : 0;
        const remainingForFirst = Math.floor(availableWidth - overflowWidth);
        if (remainingForFirst >= MIN_SINGLE_CHIP_PX) {
            return {
                visibleCount: 1,
                hiddenCount: hiddenIfOne,
                singleChipMaxWidth: remainingForFirst,
            };
        }
    }

    return {
        visibleCount,
        hiddenCount: total - visibleCount,
        singleChipMaxWidth: undefined,
    };
};
