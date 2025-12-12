(() => {
    const GRID_SIZE = 64;
    const GROUP_SIZE = 6;
    const CANVAS_SIZE = 320;
    const DISTRIBUTION_WIDTH = 1000;
    const DISTRIBUTION_HEIGHT = 500;
    const SCALE = CANVAS_SIZE / GRID_SIZE;
    const MIN_GRADIENT_STEPS = 2;
    const MAX_GRADIENT_STEPS = 4096;
    const MAX_GRADIENT_EDITOR_STOPS = 8;
    const CURVE_CANVAS_WIDTH = 320;
    const CURVE_CANVAS_HEIGHT = 160;
    const CURVE_POINT_RADIUS = 6;
    const CURVE_POINT_HIT_RADIUS = 12;
    const CURVE_MIN_GAP = 0.01;
    const MAX_CURVE_POINTS = 12;

    const DEFAULT_COLORS = [
        '#d036ff', '#c135ff', '#b135ff', '#a235ff', '#9235ff', '#8335ff', '#7335ff', '#6435ff', '#5435ff', '#4535ff',
        '#3635fe', '#3544fe', '#3553fe', '#3562fe', '#3572fe', '#3581fe', '#3590fe', '#35a0fe', '#34affe', '#34befe',
        '#34cefe', '#34ddfe', '#34ecfe', '#34fcfe', '#34fef1', '#34fee1', '#34fed2', '#34fec2', '#34feb3', '#34fea3',
        '#34fd94', '#34fd84', '#34fd75', '#34fd66', '#33fd56', '#33fd47', '#33fd37', '#3ffd33', '#4efd33', '#5efd33',
        '#6dfd33', '#7cfd33', '#8cfd33', '#9bfd33', '#aafd33', '#bafd33', '#c9fd33', '#d8fd33', '#e8fd33', '#f7fd33',
        '#fcf133', '#fcf033', '#fdef33', '#fded33', '#fdec33', '#fdeb33', '#fdea33', '#fde833', '#fde733', '#fde633',
        '#fde533', '#fde333', '#fde233', '#fde133', '#fde033', '#fddf33', '#fddd33', '#fddc33', '#fddb33', '#fdda33',
        '#fdd833', '#fdd733', '#fdd633', '#fdd533', '#fdd333', '#fdd233', '#fdd133', '#fdd033', '#fdce33', '#fdcd33',
        '#fdcc33', '#fdcb33', '#fdc933', '#fdc833', '#fdc733', '#fdc633', '#fdc533', '#fdc333', '#fdc233', '#fdc133',
        '#fdc033', '#fdbe33', '#fdbd33', '#fdbc33', '#fdbb33', '#fdb933', '#fdb833', '#fdb733', '#fdb633', '#fdb434',
        '#fdb334', '#fdb234', '#fdb134', '#fdaf34', '#fdae34', '#fdad34', '#fdac34', '#fdab34', '#fda934', '#fda834',
        '#fda734', '#fea634', '#fea434', '#fea334', '#fea234', '#fea134', '#fe9f34', '#fe9e34', '#fe9d34', '#fe9c34',
        '#fe9a34', '#fe9934', '#fe9834', '#fe9734', '#fe9634', '#fe9434', '#fe9334', '#fe9234', '#fe9134', '#fe8f34',
        '#fe8e34', '#fe8d34', '#fe8c34', '#fe8a34', '#fe8934', '#fe8834', '#fe8734', '#fe8534', '#fe8434', '#fe8334',
        '#fe8234', '#fe8034', '#fe7f34', '#fe7e34', '#fe7d34', '#fe7c34', '#fe7a34', '#fe7934', '#fe7835', '#fe7735',
        '#fe7535', '#fe7435', '#fe7335', '#fe7235', '#fe7035', '#fe6f35', '#fe6e35', '#fe6d35', '#fe6b35', '#fe6a35',
        '#fe6935', '#fe6835', '#fe6735', '#fe6535', '#fe6435', '#fe6335', '#fe6235', '#fe6035', '#fe5f35', '#fe5e35',
        '#ff5d35', '#ff5b35', '#ff5a35', '#ff5935', '#ff5835', '#ff5735', '#ff5535', '#ff5435', '#ff5335', '#ff5235',
        '#ff5035', '#ff4f35', '#ff4e35', '#ff4d35', '#ff4b35', '#ff4a35', '#ff4935', '#ff4835', '#ff4635', '#ff4535',
        '#ff4435', '#ff4335', '#ff4235', '#ff4035', '#ff3f35', '#ff3e35', '#ff3d35', '#ff3b36', '#ff3a36', '#ff3936'
    ];

    const CURVE_PRESETS = {
        linear: [
            { x: 0, y: 0 },
            { x: 1, y: 1 }
        ],
        'ease-in': [
            { x: 0, y: 0 },
            { x: 0.5, y: 0.1 },
            { x: 1, y: 1 }
        ],
        'ease-out': [
            { x: 0, y: 0 },
            { x: 0.5, y: 0.9 },
            { x: 1, y: 1 }
        ],
        'ease-in-out': [
            { x: 0, y: 0 },
            { x: 0.3, y: 0.1 },
            { x: 0.7, y: 0.9 },
            { x: 1, y: 1 }
        ],
        bell: [
            { x: 0, y: 0 },
            { x: 0.25, y: 0.6 },
            { x: 0.5, y: 1 },
            { x: 0.75, y: 0.6 },
            { x: 1, y: 0 }
        ]
    };

    const DEFAULT_SEQUENCE_PATH = 'data/sequences/default.txt';

    let gradientStopId = 0;
    let curvePointId = 0;
    let colorResolverElement = null;
    let visualizationRefreshHandle = null;
    let pendingVisualizationPalette = null;
    let colorProfileInputTimer = null;
    let gradientPreviewCanvas = null;

    const state = {
        colors: [...DEFAULT_COLORS],
        sequence: '',
        gradient: {
            steps: DEFAULT_COLORS.length,
            stops: []
        },
        curve: {
            points: [],
            activePointId: null
        },
        visualization: {
            counts: null,
            frequencies: [],
            maxCount: 0,
            stats: null
        }
    };

    const elements = {
        colorsInput: null,
        dnaInput: null,
        generateBtn: null,
        clearBtn: null,
        stats: null,
        heatmapImage: null,
        distributionImage: null,
        heatmapCanvas: null,
        distributionCanvas: null,
        gradientStopsContainer: null,
        gradientPreview: null,
        gradientStepsInput: null,
        addGradientStopBtn: null,
        applyGradientBtn: null,
        syncGradientBtn: null,
        curveCanvas: null,
        curvePresetButtons: [],
        resetCurveBtn: null,
        workspaceTabButtons: [],
        workspaceTabPanels: []
    };

    document.addEventListener('DOMContentLoaded', () => {
        elements.colorsInput = document.getElementById('colorsInput');
        elements.dnaInput = document.getElementById('dnaInput');
        elements.generateBtn = document.getElementById('generateBtn');
        elements.clearBtn = document.getElementById('clearBtn');
        elements.stats = document.getElementById('stats');
        elements.heatmapImage = document.getElementById('heatmapImage');
        elements.distributionImage = document.getElementById('distributionImage');
        elements.heatmapCanvas = document.getElementById('heatmapCanvas');
        elements.distributionCanvas = document.getElementById('distributionCanvas');
        elements.gradientStopsContainer = document.getElementById('gradientStops');
        elements.gradientPreview = document.getElementById('gradientPreview');
        elements.gradientStepsInput = document.getElementById('gradientSteps');
        elements.addGradientStopBtn = document.getElementById('addGradientStopBtn');
        elements.applyGradientBtn = document.getElementById('applyGradientBtn');
        elements.syncGradientBtn = document.getElementById('syncGradientBtn');
        elements.curveCanvas = document.getElementById('curveCanvas');
        elements.curvePresetButtons = Array.from(document.querySelectorAll('[data-curve-preset]'));
        elements.resetCurveBtn = document.getElementById('resetCurveBtn');
        elements.workspaceTabButtons = Array.from(document.querySelectorAll('[data-workspace-tab]'));
        elements.workspaceTabPanels = Array.from(document.querySelectorAll('[data-workspace-panel]'));

        if (elements.colorsInput) {
            elements.colorsInput.value = formatColorProfile(state.colors);
            elements.colorsInput.addEventListener('input', handleColorProfileInputChange);
        }

        if (elements.dnaInput) {
            elements.dnaInput.value = state.sequence;
        }

        elements.generateBtn.addEventListener('click', () => {
            handleGenerate();
        });

        elements.clearBtn.addEventListener('click', () => {
            if (elements.dnaInput) {
                elements.dnaInput.value = '';
                state.sequence = '';
            }
            elements.stats.innerHTML = '';
            elements.distributionImage.removeAttribute('src');
            elements.heatmapImage.removeAttribute('src');
            state.visualization.counts = null;
            state.visualization.frequencies = [];
            state.visualization.maxCount = 0;
            state.visualization.stats = null;
        });

        initializeWorkspaceTabs();
        setupGradientEditor();
        setupCurveEditor();
        loadDefaultSequence();
    });

    function setupGradientEditor() {
        if (!elements.gradientStopsContainer || !elements.gradientStepsInput) {
            return;
        }

        state.gradient.steps = clampSteps(DEFAULT_COLORS.length);
        elements.gradientStepsInput.value = state.gradient.steps;
        state.gradient.stops = buildStopsFromColors(DEFAULT_COLORS);

        if (elements.addGradientStopBtn) {
            elements.addGradientStopBtn.addEventListener('click', () => {
                addGradientStop();
                renderGradientStops();
                updateGradientPreview();
            });
        }

        if (elements.applyGradientBtn) {
            elements.applyGradientBtn.addEventListener('click', () => {
                handleApplyGradient();
            });
        }

        if (elements.syncGradientBtn) {
            elements.syncGradientBtn.addEventListener('click', () => {
                handleSyncGradient();
            });
        }

        elements.gradientStepsInput.addEventListener('input', (event) => {
            handleGradientStepsChange(event.target.value);
        });

        renderGradientStops();
        updateGradientPreview();
    }

    function setupCurveEditor() {
        if (!elements.curveCanvas) {
            return;
        }

        if (!elements.curveCanvas.getContext) {
            console.warn('Curve editor canvas not supported in this browser.');
            return;
        }

        elements.curveCanvas.width = CURVE_CANVAS_WIDTH;
        elements.curveCanvas.height = CURVE_CANVAS_HEIGHT;
        elements.curveCanvas.style.touchAction = 'none';

        state.curve.points = createCurvePresetPoints('linear');

        elements.curveCanvas.addEventListener('pointerdown', handleCurvePointerDown);
        elements.curveCanvas.addEventListener('pointermove', handleCurvePointerMove);
        elements.curveCanvas.addEventListener('pointerup', handleCurvePointerUp);
        elements.curveCanvas.addEventListener('pointerleave', handleCurvePointerUp);
        elements.curveCanvas.addEventListener('dblclick', handleCurveDoubleClick);

        if (elements.resetCurveBtn) {
            elements.resetCurveBtn.addEventListener('click', () => {
                applyCurvePreset('linear');
            });
        }

        elements.curvePresetButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const presetKey = button.getAttribute('data-curve-preset');
                applyCurvePreset(presetKey);
            });
        });

        updateGradientPreview();
    }

    function initializeWorkspaceTabs() {
        if (!elements.workspaceTabButtons.length || !elements.workspaceTabPanels.length) {
            return;
        }

        elements.workspaceTabButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const target = button.getAttribute('data-workspace-tab');
                if (target) {
                    activateWorkspaceTab(target);
                }
            });

            button.addEventListener('keydown', (event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
                    return;
                }

                event.preventDefault();
                const direction = event.key === 'ArrowRight' ? 1 : -1;
                focusNeighborWorkspaceTab(button, direction);
            });
        });

        const activeButton = elements.workspaceTabButtons.find((button) => button.classList.contains('workspace-tab--active'))
            || elements.workspaceTabButtons[0];

        if (activeButton) {
            const target = activeButton.getAttribute('data-workspace-tab');
            if (target) {
                activateWorkspaceTab(target);
            }
        }
    }

    function focusNeighborWorkspaceTab(currentButton, direction) {
        const currentIndex = elements.workspaceTabButtons.indexOf(currentButton);
        if (currentIndex === -1) {
            return;
        }

        const nextIndex = (currentIndex + direction + elements.workspaceTabButtons.length) % elements.workspaceTabButtons.length;
        const nextButton = elements.workspaceTabButtons[nextIndex];

        if (nextButton) {
            nextButton.focus();
            const target = nextButton.getAttribute('data-workspace-tab');
            if (target) {
                activateWorkspaceTab(target);
            }
        }
    }

    function activateWorkspaceTab(target) {
        elements.workspaceTabButtons.forEach((button) => {
            const isActive = button.getAttribute('data-workspace-tab') === target;
            button.classList.toggle('workspace-tab--active', isActive);
            button.setAttribute('aria-selected', String(isActive));
            button.setAttribute('tabindex', isActive ? '0' : '-1');
        });

        elements.workspaceTabPanels.forEach((panel) => {
            const isActive = panel.getAttribute('data-workspace-panel') === target;
            panel.classList.toggle('workspace-tabpanel--active', isActive);
            if (isActive) {
                panel.removeAttribute('hidden');
            } else {
                panel.setAttribute('hidden', '');
            }
        });

    }

    async function loadDefaultSequence() {
        toggleGenerateButton(true, 'Loading...');
        elements.stats.innerHTML = '<p>Loading default sequence...</p>';

        try {
            const response = await fetch(DEFAULT_SEQUENCE_PATH, { cache: 'no-cache' });
            if (!response.ok) {
                throw new Error(`Failed to fetch default sequence: ${response.status} ${response.statusText}`);
            }

            const text = await response.text();
            const sanitized = sanitizeSequence(text);

            if (!sanitized) {
                elements.stats.innerHTML = '<p>Default sequence file did not contain usable bases. Paste a sequence to continue.</p>';
                if (elements.dnaInput) {
                    elements.dnaInput.value = '';
                }
                state.sequence = '';
                state.visualization.counts = null;
                state.visualization.frequencies = [];
                state.visualization.maxCount = 0;
                state.visualization.stats = null;
                return;
            }

            state.sequence = sanitized;
            if (elements.dnaInput) {
                elements.dnaInput.value = sanitized;
                elements.dnaInput.scrollTop = 0;
            }

            handleGenerate();
        } catch (error) {
            console.error('Error loading default sequence:', error);
            elements.stats.innerHTML = '<p>Unable to load default sequence. Paste a sequence manually.</p>';
            state.visualization.counts = null;
            state.visualization.frequencies = [];
            state.visualization.maxCount = 0;
            state.visualization.stats = null;
        } finally {
            toggleGenerateButton(false);
        }
    }

    function handleColorProfileInputChange() {
        if (!elements.colorsInput) {
            return;
        }

        if (colorProfileInputTimer) {
            clearTimeout(colorProfileInputTimer);
        }

        colorProfileInputTimer = setTimeout(() => {
            colorProfileInputTimer = null;

            const rawValue = elements.colorsInput.value.trim();
            if (!rawValue) {
                return;
            }

            const parsed = parseColorProfile(rawValue);
            if (!Array.isArray(parsed) || !parsed.length) {
                return;
            }

            const normalized = parsed
                .filter((value) => typeof value === 'string' && value.trim())
                .map((value) => normalizeColorString(value));

            if (!normalized.length) {
                return;
            }

            state.colors = normalized;
            state.gradient.steps = clampSteps(normalized.length);

            if (elements.gradientStepsInput) {
                elements.gradientStepsInput.value = state.gradient.steps;
            }

            requestVisualizationRefresh(normalized);
        }, 200);
    }

    function handleGradientStepsChange(rawValue) {
        const nextValue = clampSteps(rawValue);
        state.gradient.steps = nextValue;
        if (elements.gradientStepsInput) {
            elements.gradientStepsInput.value = nextValue;
        }
        updateGradientPreview();
    }

    function handleApplyGradient() {
        if (!state.gradient.stops.length) {
            return;
        }

        const stops = getSortedStops(state.gradient.stops);
        if (stops.length < 2) {
            return;
        }

        const colors = generateGradientColors(stops, state.gradient.steps, state.curve.points);
        if (!colors.length) {
            return;
        }

        state.colors = colors;
        if (elements.colorsInput) {
            elements.colorsInput.value = formatColorProfile(colors);
        }
        handleGenerate();
    }

    function handleSyncGradient() {
        if (!state.colors.length) {
            return;
        }

        state.gradient.steps = clampSteps(state.colors.length);
        if (elements.gradientStepsInput) {
            elements.gradientStepsInput.value = state.gradient.steps;
        }

        state.gradient.stops = buildStopsFromColors(state.colors);
        renderGradientStops();
        updateGradientPreview();
    }

    function renderGradientStops() {
        if (!elements.gradientStopsContainer) {
            return;
        }

        state.gradient.stops.sort((a, b) => a.position - b.position);
        const stops = state.gradient.stops;
        const container = elements.gradientStopsContainer;
        container.innerHTML = '';

        stops.forEach((stop, index) => {
            const row = document.createElement('div');
            row.className = 'gradient-stop-row';

            const colorWrapper = document.createElement('div');
            colorWrapper.className = 'gradient-stop-color';

            const colorInput = document.createElement('input');
            colorInput.type = 'color';
            colorInput.value = normalizeHexColor(stop.color);
            colorInput.setAttribute('aria-label', `Gradient stop ${index + 1} color`);
            colorInput.addEventListener('input', (event) => {
                stop.color = normalizeHexColor(event.target.value);
                updateGradientPreview();
            });

            colorWrapper.appendChild(colorInput);

            const positionWrapper = document.createElement('div');
            positionWrapper.className = 'gradient-stop-position';

            const positionValue = document.createElement('span');
            positionValue.className = 'position-value';
            positionValue.textContent = `${Math.round(stop.position)}%`;

            const positionInput = document.createElement('input');
            positionInput.type = 'range';
            positionInput.min = '0';
            positionInput.max = '100';
            positionInput.value = String(stop.position);
            positionInput.setAttribute('aria-label', `Gradient stop ${index + 1} position`);
            positionInput.addEventListener('input', (event) => {
                const newPosition = clamp(Number(event.target.value), 0, 100);
                stop.position = newPosition;
                positionValue.textContent = `${Math.round(newPosition)}%`;
                updateGradientPreview();
            });
            positionInput.addEventListener('change', () => {
                state.gradient.stops.sort((a, b) => a.position - b.position);
                renderGradientStops();
            });

            positionWrapper.appendChild(positionValue);
            positionWrapper.appendChild(positionInput);

            const alphaWrapper = document.createElement('div');
            alphaWrapper.className = 'gradient-stop-alpha';

            const alphaValue = document.createElement('span');
            alphaValue.className = 'alpha-value';
            alphaValue.textContent = `${Math.round((stop.alpha ?? 1) * 100)}%`;

            const alphaInput = document.createElement('input');
            alphaInput.type = 'range';
            alphaInput.min = '0';
            alphaInput.max = '100';
            alphaInput.value = String(Math.round((stop.alpha ?? 1) * 100));
            alphaInput.setAttribute('aria-label', `Gradient stop ${index + 1} alpha`);
            alphaInput.addEventListener('input', (event) => {
                const percent = clamp(Number(event.target.value), 0, 100);
                const alpha = percent / 100;
                stop.alpha = alpha;
                alphaValue.textContent = `${percent}%`;
                updateGradientPreview();
            });

            alphaWrapper.appendChild(alphaValue);
            alphaWrapper.appendChild(alphaInput);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.textContent = 'Remove';
            removeBtn.className = 'gradient-remove-btn';
            removeBtn.disabled = stops.length <= 2;
            removeBtn.addEventListener('click', () => {
                if (removeGradientStop(stop.id)) {
                    renderGradientStops();
                    updateGradientPreview();
                }
            });

            row.appendChild(colorWrapper);
            row.appendChild(positionWrapper);
            row.appendChild(alphaWrapper);
            row.appendChild(removeBtn);
            container.appendChild(row);
        });

        if (elements.addGradientStopBtn) {
            elements.addGradientStopBtn.disabled = state.gradient.stops.length >= MAX_GRADIENT_EDITOR_STOPS;
        }

        updateGradientPreview();
    }

    function updateGradientPreview() {
        if (!elements.gradientPreview) {
            return;
        }

        const stops = getSortedStops(state.gradient.stops);
        const normalizedStops = normalizeStopsForSampling(stops);
        if (!normalizedStops.length) {
            elements.gradientPreview.style.background = 'transparent';
            elements.gradientPreview.style.backgroundImage = '';
            drawCurveCanvas();
            return;
        }

        const curve = getSortedCurvePoints(state.curve.points);
        const runtimeColors = buildPaletteFromStops(normalizedStops, state.gradient.steps, curve);
        const sampleCount = clamp(Math.min(state.gradient.steps, 256), MIN_GRADIENT_STEPS, 256);
        const previewColors = buildPaletteFromStops(normalizedStops, sampleCount, curve, true);

        if (!previewColors.length) {
            elements.gradientPreview.style.background = 'transparent';
            elements.gradientPreview.style.backgroundImage = '';
            drawCurveCanvas();
            return;
        }

        const divisor = Math.max(previewColors.length - 1, 1);
        const gradientSpec = previewColors
            .map((color, index) => `${color} ${(index / divisor) * 100}%`)
            .join(', ');

        const textureUrl = renderGradientPreviewTexture(normalizedStops, curve, true);
        if (textureUrl) {
            elements.gradientPreview.style.backgroundImage = `url(${textureUrl})`;
            elements.gradientPreview.style.backgroundSize = 'cover';
            elements.gradientPreview.style.backgroundRepeat = 'no-repeat';
        } else if (gradientSpec) {
            elements.gradientPreview.style.backgroundImage = `linear-gradient(90deg, ${gradientSpec})`;
        }

        if (elements.gradientStepsInput) {
            elements.gradientStepsInput.value = state.gradient.steps;
        }

        if (runtimeColors.length) {
            state.colors = runtimeColors;
            if (!state.visualization.counts && elements.colorsInput && document.activeElement !== elements.colorsInput) {
                const formatted = formatColorProfile(runtimeColors);
                if (elements.colorsInput.value !== formatted) {
                    elements.colorsInput.value = formatted;
                }
            }
            requestVisualizationRefresh(runtimeColors);
        }

        drawCurveCanvas();
    }

    // Batch palette-driven redraws so rapid UI edits stay responsive.
    function requestVisualizationRefresh(colors) {
        if (!Array.isArray(colors) || !colors.length) {
            return;
        }

        const palette = colors
            .filter((color) => typeof color === 'string' && color.trim())
            .map((color) => normalizeColorString(color));

        if (!palette.length) {
            return;
        }

        if (!state.visualization.counts || !state.visualization.counts.length) {
            state.colors = palette.slice();
            return;
        }

        pendingVisualizationPalette = palette;

        if (visualizationRefreshHandle) {
            return;
        }

        const scheduler = (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function')
            ? window.requestAnimationFrame.bind(window)
            : (callback) => {
                if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
                    return window.setTimeout(callback, 16);
                }
                return setTimeout(callback, 16);
            };

        visualizationRefreshHandle = scheduler(() => {
            visualizationRefreshHandle = null;
            if (!pendingVisualizationPalette || !pendingVisualizationPalette.length) {
                return;
            }
            refreshVisualizationWithPalette(pendingVisualizationPalette);
            pendingVisualizationPalette = null;
        });
    }

    // Redraw cached heatmap/distribution imagery with the supplied palette.
    function refreshVisualizationWithPalette(colors) {
        if (!Array.isArray(colors) || !colors.length) {
            return;
        }

        if (!elements.heatmapCanvas || !elements.distributionCanvas) {
            return;
        }

        const visualization = state.visualization;
        if (!visualization || !visualization.counts || !visualization.counts.length || !Array.isArray(visualization.frequencies)) {
            return;
        }

        state.colors = colors.slice();

        if (elements.colorsInput && document.activeElement !== elements.colorsInput) {
            const formatted = formatColorProfile(state.colors);
            if (elements.colorsInput.value !== formatted) {
                elements.colorsInput.value = formatted;
            }
        }

        drawHeatmap(visualization.counts, colors);
        drawDistribution(visualization.frequencies, colors, visualization.maxCount);

        if (elements.heatmapImage) {
            elements.heatmapImage.src = elements.heatmapCanvas.toDataURL();
        }

        if (elements.distributionImage) {
            elements.distributionImage.src = elements.distributionCanvas.toDataURL();
        }
    }

    function buildStopsFromColors(colors) {
        const palette = Array.isArray(colors) ? colors : [];
        if (!palette.length) {
            return [
                createGradientStop('#000000', 0),
                createGradientStop('#ffffff', 100)
            ];
        }

        const limit = Math.min(MAX_GRADIENT_EDITOR_STOPS, Math.max(palette.length, 2));
        const stops = [];
        const divisor = limit > 1 ? limit - 1 : 1;

        for (let i = 0; i < limit; i += 1) {
            const ratio = divisor === 0 ? 0 : i / divisor;
            const colorIndex = Math.min(palette.length - 1, Math.round(ratio * (palette.length - 1)));
            const position = Math.round(ratio * 100);
            const parsed = parseColorToRgba(palette[colorIndex], 1);
            stops.push(createGradientStop(rgbToHex(parsed), position, parsed.a));
        }

        if (stops.length === 1) {
            const parsed = parseColorToRgba(palette[palette.length - 1], 1);
            stops.push(createGradientStop(rgbToHex(parsed), 100, parsed.a));
        }

        return stops;
    }

    function addGradientStop() {
        if (state.gradient.stops.length >= MAX_GRADIENT_EDITOR_STOPS) {
            return;
        }

        const stops = getSortedStops(state.gradient.stops);
        if (stops.length < 2) {
            const baseColor = stops[0]?.color || '#ffffff';
            state.gradient.stops = [
                createGradientStop(baseColor, 0),
                createGradientStop(baseColor, 100)
            ];
            return;
        }

        let largestGap = -1;
        let insertIndex = 0;

        for (let i = 0; i < stops.length - 1; i += 1) {
            const gap = stops[i + 1].position - stops[i].position;
            if (gap > largestGap) {
                largestGap = gap;
                insertIndex = i;
            }
        }

        const prev = stops[insertIndex];
        const next = stops[insertIndex + 1] || prev;
        const midpoint = Math.round(prev.position + (largestGap > 0 ? largestGap / 2 : 0));
        const blendedColor = interpolateColors(prev.color, next.color, 0.5);
        const blendedAlpha = lerp(prev.alpha ?? 1, next.alpha ?? 1, 0.5);

        state.gradient.stops.push(createGradientStop(blendedColor, midpoint, blendedAlpha));
        state.gradient.stops = getSortedStops(state.gradient.stops);
    }

    function removeGradientStop(id) {
        if (state.gradient.stops.length <= 2) {
            return false;
        }

        const nextStops = state.gradient.stops.filter((stop) => stop.id !== id);
        if (nextStops.length < 2) {
            return false;
        }

        state.gradient.stops = nextStops;
        return true;
    }

    function applyCurvePreset(presetKey = 'linear') {
        state.curve.points = createCurvePresetPoints(presetKey);
        state.curve.activePointId = null;
        updateGradientPreview();
    }

    function createCurvePresetPoints(presetKey = 'linear') {
        const preset = CURVE_PRESETS[presetKey] || CURVE_PRESETS.linear;
        return preset.slice(0, MAX_CURVE_POINTS).map((point) => createCurvePoint(point.x, point.y));
    }

    function createCurvePoint(x = 0, y = 0) {
        curvePointId += 1;
        return {
            id: `curve-${curvePointId}`,
            x: clamp(Number(x), 0, 1),
            y: clamp(Number(y), 0, 1)
        };
    }

    function getSortedCurvePoints(points = state.curve.points) {
        if (!Array.isArray(points) || !points.length) {
            return [];
        }
        return [...points].sort((a, b) => a.x - b.x);
    }

    function sortCurvePoints() {
        state.curve.points.sort((a, b) => a.x - b.x);
    }

    function moveCurvePoint(point, normalizedX, normalizedY) {
        sortCurvePoints();
        const index = state.curve.points.indexOf(point);
        if (index === -1) {
            return;
        }

        if (index === 0) {
            point.x = 0;
        } else if (index === state.curve.points.length - 1) {
            point.x = 1;
        } else {
            const prev = state.curve.points[index - 1];
            const next = state.curve.points[index + 1];
            const minX = prev ? prev.x + CURVE_MIN_GAP : 0;
            const maxX = next ? next.x - CURVE_MIN_GAP : 1;
            point.x = clamp(normalizedX, minX, maxX);
        }

        point.y = clamp(normalizedY, 0, 1);
    }

    function addCurvePointAt(normalizedX, normalizedY) {
        if (state.curve.points.length >= MAX_CURVE_POINTS) {
            return null;
        }

        const point = createCurvePoint(normalizedX, normalizedY);
        state.curve.points.push(point);
        moveCurvePoint(point, normalizedX, normalizedY);
        sortCurvePoints();
        return point;
    }

    function removeCurvePoint(point) {
        if (!point || state.curve.points.length <= 2) {
            return false;
        }

        const index = state.curve.points.indexOf(point);
        if (index <= 0 || index >= state.curve.points.length - 1) {
            return false;
        }

        state.curve.points.splice(index, 1);
        return true;
    }

    function evaluateCurveAt(points, ratio) {
        if (!Array.isArray(points) || !points.length) {
            return clamp(ratio, 0, 1);
        }

        const sorted = [...points].sort((a, b) => a.x - b.x);
        const t = clamp(ratio, 0, 1);

        if (t <= sorted[0].x) {
            return clamp(sorted[0].y, 0, 1);
        }

        for (let i = 0; i < sorted.length - 1; i += 1) {
            const start = sorted[i];
            const end = sorted[i + 1];
            if (t >= start.x && t <= end.x) {
                const span = end.x - start.x || 1;
                const localT = span === 0 ? 0 : (t - start.x) / span;
                const value = start.y + localT * (end.y - start.y);
                return clamp(value, 0, 1);
            }
        }

        return clamp(sorted[sorted.length - 1].y, 0, 1);
    }

    function handleCurvePointerDown(event) {
        if (!elements.curveCanvas || event.button !== 0) {
            return;
        }

        event.preventDefault();
        const position = getCurvePointerPosition(event);
        sortCurvePoints();
        const targetPoint = findCurvePointNearCanvas(position.canvasX, position.canvasY);

        if (targetPoint) {
            state.curve.activePointId = targetPoint.id;
        } else {
            const newPoint = addCurvePointAt(position.normalizedX, position.normalizedY);
            if (newPoint) {
                state.curve.activePointId = newPoint.id;
            }
        }

        if (state.curve.activePointId) {
            elements.curveCanvas.setPointerCapture(event.pointerId);
            updateGradientPreview();
        }
    }

    function handleCurvePointerMove(event) {
        if (!elements.curveCanvas || !state.curve.activePointId) {
            return;
        }

        event.preventDefault();
        const point = state.curve.points.find((item) => item.id === state.curve.activePointId);
        if (!point) {
            return;
        }

        const position = getCurvePointerPosition(event);
        moveCurvePoint(point, position.normalizedX, position.normalizedY);
        updateGradientPreview();
    }

    function handleCurvePointerUp(event) {
        if (!elements.curveCanvas) {
            return;
        }

        event.preventDefault();
        if (elements.curveCanvas.hasPointerCapture(event.pointerId)) {
            elements.curveCanvas.releasePointerCapture(event.pointerId);
        }

        state.curve.activePointId = null;
        drawCurveCanvas();
    }

    function handleCurveDoubleClick(event) {
        if (!elements.curveCanvas) {
            return;
        }

        event.preventDefault();
        const position = getCurvePointerPosition(event);
        const targetPoint = findCurvePointNearCanvas(position.canvasX, position.canvasY, CURVE_POINT_RADIUS * 1.2);

        if (removeCurvePoint(targetPoint)) {
            state.curve.activePointId = null;
            updateGradientPreview();
        }
    }

    function getCurvePointerPosition(event) {
        const rect = elements.curveCanvas.getBoundingClientRect();
        const scaleX = elements.curveCanvas.width / rect.width;
        const scaleY = elements.curveCanvas.height / rect.height;

        const canvasX = clamp((event.clientX - rect.left) * scaleX, 0, elements.curveCanvas.width);
        const canvasY = clamp((event.clientY - rect.top) * scaleY, 0, elements.curveCanvas.height);

        return {
            canvasX,
            canvasY,
            normalizedX: elements.curveCanvas.width === 0 ? 0 : canvasX / elements.curveCanvas.width,
            normalizedY: elements.curveCanvas.height === 0 ? 0 : 1 - (canvasY / elements.curveCanvas.height)
        };
    }

    function findCurvePointNearCanvas(canvasX, canvasY, tolerance = CURVE_POINT_HIT_RADIUS) {
        if (!elements.curveCanvas) {
            return null;
        }

        const width = elements.curveCanvas.width;
        const height = elements.curveCanvas.height;

        for (const point of state.curve.points) {
            const px = clamp(point.x, 0, 1) * width;
            const py = (1 - clamp(point.y, 0, 1)) * height;
            const dx = canvasX - px;
            const dy = canvasY - py;
            if (Math.sqrt(dx * dx + dy * dy) <= tolerance) {
                return point;
            }
        }

        return null;
    }

    function drawCurveCanvas() {
        if (!elements.curveCanvas) {
            return;
        }

        const ctx = elements.curveCanvas.getContext('2d');
        if (!ctx) {
            return;
        }

        const width = elements.curveCanvas.width;
        const height = elements.curveCanvas.height;

        drawCurveBackground(ctx, width, height);

        const points = getSortedCurvePoints();
        if (points.length < 2) {
            return;
        }

        ctx.lineWidth = 2;
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(points[0].x * width, (1 - points[0].y) * height);
        for (let i = 1; i < points.length; i += 1) {
            ctx.lineTo(points[i].x * width, (1 - points[i].y) * height);
        }
        ctx.stroke();

        points.forEach((point) => {
            const canvasX = point.x * width;
            const canvasY = (1 - point.y) * height;
            ctx.beginPath();
            ctx.fillStyle = '#f8fafc';
            ctx.arc(canvasX, canvasY, CURVE_POINT_RADIUS, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = point.id === state.curve.activePointId ? '#38bdf8' : 'rgba(148, 163, 184, 0.8)';
            ctx.stroke();
        });
    }

    function drawCurveBackground(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 1; i < 4; i += 1) {
            const y = (height / 4) * i;
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        for (let i = 1; i < 4; i += 1) {
            const x = (width / 4) * i;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(width, 0);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, 0);
        ctx.lineTo(width, 0);
        ctx.stroke();
    }


    function generateGradientColors(stops, steps, curvePoints = state.curve.points) {
        const normalizedStops = normalizeStopsForSampling(stops);
        return buildPaletteFromStops(normalizedStops, steps, curvePoints);
    }

    function normalizeStopsForSampling(stops = state.gradient.stops) {
        return getSortedStops(stops).map((stop) => {
            const parsed = parseColorToRgba(stop.color, stop.alpha ?? 1);
            return {
                r: parsed.r,
                g: parsed.g,
                b: parsed.b,
                a: clamp(parsed.a, 0, 1),
                position: clamp(stop.position, 0, 100) / 100
            };
        });
    }

    function buildPaletteFromStops(normalizedStops, steps, curvePoints = state.curve.points, invertCurve = false) {
        if (!Array.isArray(normalizedStops) || !normalizedStops.length) {
            return [];
        }

        const stepCount = clampSteps(steps || normalizedStops.length);
        const palette = [];
        const curve = getSortedCurvePoints(curvePoints);

        for (let i = 0; i < stepCount; i += 1) {
            const ratio = stepCount === 1 ? 0 : i / (stepCount - 1);
            const curvedRatio = sampleRatioWithCurve(curve, ratio, invertCurve);
            palette.push(sampleGradientColor(normalizedStops, curvedRatio));
        }

        return palette;
    }

    function renderGradientPreviewTexture(normalizedStops, curvePoints = state.curve.points, invertCurve = false) {
        if (!elements.gradientPreview || !Array.isArray(normalizedStops) || !normalizedStops.length) {
            return null;
        }

        const curve = getSortedCurvePoints(curvePoints);
        const deviceScale = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
        const targetWidth = Math.max(1, Math.round((elements.gradientPreview.clientWidth || 320) * deviceScale));
        const targetHeight = Math.max(1, Math.round((elements.gradientPreview.clientHeight || 64) * deviceScale));

        if (!gradientPreviewCanvas) {
            gradientPreviewCanvas = document.createElement('canvas');
        }

        if (gradientPreviewCanvas.width !== targetWidth || gradientPreviewCanvas.height !== targetHeight) {
            gradientPreviewCanvas.width = targetWidth;
            gradientPreviewCanvas.height = targetHeight;
        }

        const ctx = gradientPreviewCanvas.getContext('2d');
        if (!ctx) {
            return null;
        }

        for (let x = 0; x < targetWidth; x += 1) {
            const ratio = targetWidth === 1 ? 0 : x / (targetWidth - 1);
            const curvedRatio = sampleRatioWithCurve(curve, ratio, invertCurve);
            const color = sampleGradientColor(normalizedStops, curvedRatio);
            ctx.fillStyle = color;
            ctx.fillRect(x, 0, 1, targetHeight);
        }

        return gradientPreviewCanvas.toDataURL();
    }

    function sampleRatioWithCurve(curve, ratio, invertCurve) {
        const curved = evaluateCurveAt(curve, ratio);
        return invertCurve ? 1 - curved : curved;
    }

    function sampleGradientColor(stops, ratio) {
        if (!stops.length) {
            return 'rgba(0, 0, 0, 1)';
        }

        const first = stops[0];
        const last = stops[stops.length - 1];

        if (ratio <= first.position) {
            return rgbaToString(first);
        }
        if (ratio >= last.position) {
            return rgbaToString(last);
        }

        for (let i = 0; i < stops.length - 1; i += 1) {
            const start = stops[i];
            const end = stops[i + 1];
            if (ratio >= start.position && ratio <= end.position) {
                const span = end.position - start.position || 1;
                const localT = (ratio - start.position) / span;
                return rgbaToString({
                    r: lerp(start.r, end.r, localT),
                    g: lerp(start.g, end.g, localT),
                    b: lerp(start.b, end.b, localT),
                    a: lerp(start.a, end.a, localT)
                });
            }
        }

        return rgbaToString(last);
    }

    function getSortedStops(stops = state.gradient.stops) {
        return [...stops].sort((a, b) => a.position - b.position);
    }

    function createGradientStop(color, position, alpha = 1) {
        gradientStopId += 1;
        return {
            id: `stop-${gradientStopId}`,
            color: normalizeHexColor(color),
            position: clamp(Math.round(position), 0, 100),
            alpha: clamp(alpha, 0, 1)
        };
    }

    function normalizeHexColor(color) {
        if (typeof color !== 'string') {
            return '#000000';
        }

        const trimmed = color.trim();
        const lowerCase = trimmed.toLowerCase();

        if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
            return lowerCase;
        }

        if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
            const r = lowerCase[1];
            const g = lowerCase[2];
            const b = lowerCase[3];
            return `#${r}${r}${g}${g}${b}${b}`;
        }

        const rgbRegex = /^rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(\d*\.?\d+))?\s*\)$/i;
        const rgbMatch = lowerCase.match(rgbRegex);
        if (rgbMatch) {
            const r = clamp(parseInt(rgbMatch[1], 10), 0, 255);
            const g = clamp(parseInt(rgbMatch[2], 10), 0, 255);
            const b = clamp(parseInt(rgbMatch[3], 10), 0, 255);
            return rgbToHex({ r, g, b });
        }

        if (typeof document !== 'undefined') {
            if (!colorResolverElement) {
                colorResolverElement = document.createElement('span');
                colorResolverElement.style.position = 'absolute';
                colorResolverElement.style.left = '-9999px';
                colorResolverElement.style.top = '-9999px';
                colorResolverElement.style.pointerEvents = 'none';
                colorResolverElement.style.visibility = 'hidden';
                document.body.appendChild(colorResolverElement);
            }

            colorResolverElement.style.color = trimmed;
            const computed = getComputedStyle(colorResolverElement).color;
            const computedMatch = computed.match(rgbRegex);
            if (computedMatch) {
                const r = clamp(parseInt(computedMatch[1], 10), 0, 255);
                const g = clamp(parseInt(computedMatch[2], 10), 0, 255);
                const b = clamp(parseInt(computedMatch[3], 10), 0, 255);
                return rgbToHex({ r, g, b });
            }
        }

        return '#000000';
    }

    function interpolateColors(colorA, colorB, t) {
        const start = hexToRgb(colorA);
        const end = hexToRgb(colorB);
        return rgbToHex({
            r: lerp(start.r, end.r, t),
            g: lerp(start.g, end.g, t),
            b: lerp(start.b, end.b, t)
        });
    }

    function hexToRgb(hex) {
        const normalized = normalizeHexColor(hex).replace('#', '');
        return {
            r: parseInt(normalized.slice(0, 2), 16),
            g: parseInt(normalized.slice(2, 4), 16),
            b: parseInt(normalized.slice(4, 6), 16)
        };
    }

    function rgbToHex({ r, g, b }) {
        return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
    }

    function componentToHex(value) {
        const clamped = clamp(Math.round(value), 0, 255);
        return clamped.toString(16).padStart(2, '0');
    }

    function clampSteps(value) {
        const numeric = Number(value);
        const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : MIN_GRADIENT_STEPS;
        return clamp(safeValue, MIN_GRADIENT_STEPS, MAX_GRADIENT_STEPS);
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function lerp(start, end, t) {
        return start + (end - start) * clamp(t, 0, 1);
    }

    function handleGenerate() {
        toggleGenerateButton(true);

        const colorsSource = elements.colorsInput ? elements.colorsInput.value.trim() : '';
        const parsedColors = colorsSource ? parseColorProfile(colorsSource) : [];
        const colors = parsedColors.length
            ? parsedColors
            : (state.colors.length ? [...state.colors] : [...DEFAULT_COLORS]);
        state.colors = [...colors];
        state.gradient.steps = clampSteps(colors.length);
        if (elements.gradientStepsInput) {
            elements.gradientStepsInput.value = state.gradient.steps;
        }

        const sequenceSource = elements.dnaInput ? elements.dnaInput.value : state.sequence;
        const sequence = sanitizeSequence(sequenceSource);
        state.sequence = sequence;
        if (elements.dnaInput && elements.dnaInput.value !== sequence) {
            elements.dnaInput.value = sequence;
        }

        const points = Math.floor(sequence.length / GROUP_SIZE);
        if (!points) {
            elements.stats.innerHTML = '<p>No complete codon pairs found. Add more bases and retry.</p>';
            
            elements.distributionImage.removeAttribute('src');
            elements.heatmapImage.removeAttribute('src');
            state.visualization.counts = null;
            state.visualization.frequencies = [];
            state.visualization.maxCount = 0;
            state.visualization.stats = null;
            toggleGenerateButton(false);
            return;
        }

        const counts = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));

        for (let i = 0; i < points; i += 1) {
            const start = i * GROUP_SIZE;
            const codonX = sequence.slice(start, start + 3);
            const codonY = sequence.slice(start + 3, start + 6);
            const xIndex = codonToIndex(codonX);
            const yIndex = codonToIndex(codonY);
            if (xIndex === -1 || yIndex === -1) {
                continue;
            }
            counts[xIndex][yIndex] += 1;
        }

        const { maxCount, maxX, maxY, minCount, minX, minY, mean, standardDeviation, absoluteDeviation, frequencyList } = analyzeCounts(counts, points);

        const stats = {
            baseCount: sequence.length,
            points,
            maxCount,
            maxX,
            maxY,
            minCount,
            minX,
            minY,
            mean,
            standardDeviation,
            absoluteDeviation
        };

        state.visualization = {
            counts,
            frequencies: frequencyList,
            maxCount,
            stats
        };

        state.colors = colors;
        refreshVisualizationWithPalette(colors);

        elements.stats.innerHTML = buildStatsMarkup(stats);

        updateGradientPreview();
        toggleGenerateButton(false);
    }

    function toggleGenerateButton(isBusy, busyLabel = 'Generating...') {
        if (!elements.generateBtn) {
            return;
        }
        elements.generateBtn.disabled = isBusy;
        elements.generateBtn.textContent = isBusy ? busyLabel : 'Generate';
    }

    function parseColorProfile(raw) {
        if (!raw) {
            return [];
        }
        try {
            return new Function(`return (${raw});`)();
        } catch (error) {
            console.warn('Unable to parse color profile, falling back to default.', error);
            return [];
        }
    }

    function sanitizeSequence(raw) {
        if (!raw) {
            return '';
        }
        return raw.toUpperCase().replace(/[^ACGT]/g, '');
    }

    function codonToIndex(codon) {
        if (codon.length < 3) {
            return -1;
        }
        const values = [
            nucleotideToValue(codon[0]),
            nucleotideToValue(codon[1]),
            nucleotideToValue(codon[2])
        ];
        if (values.includes(-1)) {
            return -1;
        }
        // Original mapping weights the first nucleotide least and the last most.
        return values[0] + values[1] * 4 + values[2] * 16;
    }

    function nucleotideToValue(nucleotide) {
        switch (nucleotide) {
            case 'G':
                return 0;
            case 'C':
                return 1;
            case 'A':
                return 2;
            case 'T':
                return 3;
            default:
                return -1;
        }
    }

    function analyzeCounts(counts, points) {
        let maxCount = 0;
        let maxX = 0;
        let maxY = 0;
        let minCount = Number.POSITIVE_INFINITY;
        let minX = 0;
        let minY = 0;
        const distribution = [];

        const mean = points / (GRID_SIZE * GRID_SIZE);
        let totalSquaredDeviation = 0;
        let totalAbsoluteDeviation = 0;

        for (let x = 0; x < GRID_SIZE; x += 1) {
            for (let y = 0; y < GRID_SIZE; y += 1) {
                const value = counts[x][y];
                if (value > maxCount) {
                    maxCount = value;
                    maxX = x;
                    maxY = y;
                }
                if (value < minCount) {
                    minCount = value;
                    minX = x;
                    minY = y;
                }
                distribution.push(value);
                const difference = value - mean;
                totalSquaredDeviation += difference * difference;
                totalAbsoluteDeviation += Math.abs(difference);
            }
        }

        const standardDeviation = Math.sqrt(totalSquaredDeviation / (GRID_SIZE * GRID_SIZE));
        const absoluteDeviation = totalAbsoluteDeviation / (GRID_SIZE * GRID_SIZE);

        return {
            maxCount,
            maxX,
            maxY,
            minCount: Number.isFinite(minCount) ? minCount : 0,
            minX,
            minY,
            mean,
            standardDeviation,
            absoluteDeviation,
            frequencyList: distribution
        };
    }

    function drawHeatmap(counts, colors) {
        const ctx = elements.heatmapCanvas.getContext('2d');
        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        for (let x = 0; x < GRID_SIZE; x += 1) {
            for (let y = 0; y < GRID_SIZE; y += 1) {
                const value = counts[x][y];
                const colorIndex = Math.min(colors.length - 1, value);
                const color = colors[colorIndex >= 0 ? colorIndex : 0] || '#000000';
                ctx.fillStyle = color;
                ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
            }
        }
    }

    function drawDistribution(frequencies, colors, maxCount) {
        const ctx = elements.distributionCanvas.getContext('2d');
        ctx.clearRect(0, 0, DISTRIBUTION_WIDTH, DISTRIBUTION_HEIGHT);

        if (!frequencies.length) {
            return;
        }

        const histogram = Array.from({ length: maxCount + 1 }, () => 0);
        frequencies.forEach((count) => {
            histogram[count] += 1;
        });

        const segments = Math.max(histogram.length, 1);
        const barWidth = DISTRIBUTION_WIDTH / segments;
        const maxFrequency = Math.max(...histogram);
        const verticalScale = maxFrequency ? DISTRIBUTION_HEIGHT / maxFrequency : 0;

        histogram.forEach((frequency, index) => {
            if (!frequency) {
                return;
            }
            const height = frequency * verticalScale;
            const x = index * barWidth;
            const y = DISTRIBUTION_HEIGHT - height;
            const colorIndex = Math.min(colors.length - 1, index);
            ctx.fillStyle = colors[colorIndex >= 0 ? colorIndex : 0] || '#000000';
            ctx.fillRect(x, y, Math.ceil(barWidth), height);
        });
    }

    function buildStatsMarkup(stats) {
        return [
            `<p><strong>Number of Bases:</strong> ${stats.baseCount}</p>`,
            `<p><strong>Number of Data Points:</strong> ${stats.points}</p>`,
            `<p><strong>Min Count:</strong> (${stats.minX}, ${stats.minY}) with ${stats.minCount}</p>`,
            `<p><strong>Max Count:</strong> (${stats.maxX}, ${stats.maxY}) with ${stats.maxCount}</p>`,
            `<p><strong>Mean Count:</strong> ${formatNumber(stats.mean)}</p>`,
            `<p><strong>Standard Deviation:</strong> ${formatNumber(stats.standardDeviation)}</p>`,
            `<p><strong>Absolute Deviation:</strong> ${formatNumber(stats.absoluteDeviation)}</p>`
        ].join('');
    }

    function normalizeColorString(color, alphaOverride) {
        const parsed = parseColorToRgba(color, alphaOverride ?? 1);
        return rgbaToString(parsed);
    }

    function parseColorToRgba(color, fallbackAlpha = 1) {
        const safeAlpha = clamp(Number.isFinite(fallbackAlpha) ? fallbackAlpha : 1, 0, 1);
        const defaultResult = { r: 0, g: 0, b: 0, a: safeAlpha };

        if (typeof color !== 'string') {
            return defaultResult;
        }

        const trimmed = color.trim();
        if (!trimmed) {
            return defaultResult;
        }

        const hex8 = /^#([0-9a-f]{8})$/i;
        const hex4 = /^#([0-9a-f]{4})$/i;
        const hex6 = /^#([0-9a-f]{6})$/i;
        const hex3 = /^#([0-9a-f]{3})$/i;
        const rgbaRegex = /^rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(\d*\.?\d+))?\s*\)$/i;

        const alphaFromUnit = (value) => clamp(value, 0, 1);

        if (hex8.test(trimmed)) {
            const [, value] = trimmed.match(hex8);
            const r = parseInt(value.slice(0, 2), 16);
            const g = parseInt(value.slice(2, 4), 16);
            const b = parseInt(value.slice(4, 6), 16);
            const a = parseInt(value.slice(6, 8), 16) / 255;
            return { r, g, b, a: alphaFromUnit(a) };
        }

        if (hex6.test(trimmed)) {
            const [, value] = trimmed.match(hex6);
            return {
                r: parseInt(value.slice(0, 2), 16),
                g: parseInt(value.slice(2, 4), 16),
                b: parseInt(value.slice(4, 6), 16),
                a: safeAlpha
            };
        }

        if (hex4.test(trimmed)) {
            const [, value] = trimmed.match(hex4);
            const r = value[0];
            const g = value[1];
            const b = value[2];
            const a = value[3];
            return {
                r: parseInt(`${r}${r}`, 16),
                g: parseInt(`${g}${g}`, 16),
                b: parseInt(`${b}${b}`, 16),
                a: alphaFromUnit(parseInt(`${a}${a}`, 16) / 255)
            };
        }

        if (hex3.test(trimmed)) {
            const [, value] = trimmed.match(hex3);
            const r = value[0];
            const g = value[1];
            const b = value[2];
            return {
                r: parseInt(`${r}${r}`, 16),
                g: parseInt(`${g}${g}`, 16),
                b: parseInt(`${b}${b}`, 16),
                a: safeAlpha
            };
        }

        const rgbaMatch = trimmed.match(rgbaRegex);
        if (rgbaMatch) {
            const r = clamp(parseInt(rgbaMatch[1], 10), 0, 255);
            const g = clamp(parseInt(rgbaMatch[2], 10), 0, 255);
            const b = clamp(parseInt(rgbaMatch[3], 10), 0, 255);
            const aRaw = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : safeAlpha;
            return { r, g, b, a: alphaFromUnit(aRaw) };
        }

        if (typeof document !== 'undefined') {
            if (!colorResolverElement) {
                colorResolverElement = document.createElement('span');
                colorResolverElement.style.position = 'absolute';
                colorResolverElement.style.left = '-9999px';
                colorResolverElement.style.top = '-9999px';
                colorResolverElement.style.pointerEvents = 'none';
                colorResolverElement.style.visibility = 'hidden';
                document.body.appendChild(colorResolverElement);
            }

            colorResolverElement.style.color = trimmed;
            const computed = getComputedStyle(colorResolverElement).color;
            const computedMatch = computed.match(rgbaRegex);
            if (computedMatch) {
                const r = clamp(parseInt(computedMatch[1], 10), 0, 255);
                const g = clamp(parseInt(computedMatch[2], 10), 0, 255);
                const b = clamp(parseInt(computedMatch[3], 10), 0, 255);
                const aRaw = computedMatch[4] !== undefined ? parseFloat(computedMatch[4]) : safeAlpha;
                return { r, g, b, a: alphaFromUnit(aRaw) };
            }
        }

        return defaultResult;
    }

    function rgbaToString({ r, g, b, a }) {
        const safeR = clamp(Math.round(r), 0, 255);
        const safeG = clamp(Math.round(g), 0, 255);
        const safeB = clamp(Math.round(b), 0, 255);
        const safeA = clamp(Number.isFinite(a) ? a : 1, 0, 1);
        return `rgba(${safeR}, ${safeG}, ${safeB}, ${Number(safeA.toFixed(3))})`;
    }

    function formatColorProfile(colors) {
        return `[${colors.map((color) => `'${color}'`).join(', ')}]`;
    }

    function formatNumber(value) {
        return Number.isFinite(value) ? value.toFixed(4) : '0.0000';
    }
})();