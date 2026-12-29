<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { ElTabs, ElTabPane, ElMessage, ElOption, ElSelect, TabPaneName, TabsPaneContext } from 'element-plus'
import {
  Aim,
  Brush,
  CirclePlus,
  Close,
  Connection,
  CopyDocument,
  Crop,
  DataLine,
  EditPen,
  Files,
  FullScreen,
  MagicStick,
  Minus,
  Moon,
  Operation,
  Pointer,
  Position,
  Scissor,
  Search,
  Sunny,
} from '@element-plus/icons-vue'
import { MlRibbon } from '@mlightcad/ribbon'
import type {
  RibbonComponentSize,
  RibbonLayout,
  RibbonLocaleTexts,
  RibbonTabModel,

} from '@mlightcad/ribbon'
import MlDemoColorDropdown from './MlDemoColorDropdown.vue'
import MlDemoHatchButton from './MlDemoHatchButton.vue'
import MlDemoLineTypeDropdown from './MlDemoLineTypeDropdown.vue'
import MlDemoLineWeightDropdown from './MlDemoLineWeightDropdown.vue'
import type { MlDemoCadDropdownOption } from './demoCadDropdown.ts'

import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import IntroPage from './IntroPage.vue'
import Drawing from './Drawing.vue'
import { useViewStore } from 'sgcad'
import { getCurrViewport,CommandStack } from "sgcad"
import { useFileDialog } from '@vueuse/core'
/**
 * @component App
 * @description
 * Interactive playground for `MlRibbon` showcasing layout switching, sizing,
 * contextual tabs, overflow behavior, file menu, backstage, and localization texts.
 *
 * @usage
 * Use this demo as a reference integration:
 * 1. Build a `RibbonTabModel[]` with groups/collections/items.
 * 2. Bind ribbon state through `v-model:active-tab`, `v-model:layout`, and `v-model:minimized`.
 * 3. Provide optional text overrides and file commands.
 * 4. Optionally customize backstage entirely via `#backstage` slot.
 * 5. Embed schema-driven custom Vue components inside ribbon groups with `type: 'custom'`.
 *
 * @example
 * ```vue
 * <MlRibbon
 *   v-model:active-tab="activeTab"
 *   v-model:layout="layout"
 *   v-model:minimized="minimized"
 *   :tabs="tabs"
 *   :texts="ribbonTexts"
 *   :file-menu-items="fileMenuItems"
 * />
 * ```
 */
const viewStore = useViewStore()
const layout = ref<RibbonLayout>('classic')
const minimized = ref(false)
const activeTab = ref('home')
// Demo-only size switch; mirrors external consumer-controlled ribbon sizing.
const ribbonSize = ref<RibbonComponentSize>('default')
// Global page theme driven by demo ribbon commands.
const theme = ref<'light' | 'dark'>('dark')
const gridSnap = ref(true)
const entityColor = ref('bylayer')
const entityLineType = ref('continuous')
const entityLineWeight = ref('0.25')
const hatchPattern = ref('ansi31')
const arrayCount = ref(4)
const arraySpacing = ref(24)
const arrayAngle = ref(45)
const visualStyle = ref('visual-style-clean')
/** Selected id for the demo gallery that has fewer items than `inlineItemLimit` (manual regression check). */
const inlineLimitDemoStyle = ref('limit-demo-a')
const language = ref<'en-US' | 'zh-CN'>('zh-CN')
const lastCommand = ref('None')
const ribbonDisabled = ref(false)
const createContextOpen = ref(false)
const selectionContextOpen = ref(true)
const viewportWidth = ref(
  typeof window === 'undefined' ? 1280 : window.innerWidth,
)
const isVisualStyleGalleryCollapsed = computed(() => viewportWidth.value < 980)
// const visualStyleDemoTargets = [
//   'visual-style-clean',
//   'visual-style-realistic',
//   'visual-style-analysis',
// ]

// Localizes a ribbon string via the active language.
const t = (text: string): string => translate(text) ?? text

// Sample ribbon schema that demonstrates common item types, priorities and overflow rules.
// Reactive state and Pinia values can be read directly inside this computed.
const tabs = computed<RibbonTabModel[]>(() => [
  {
    id: 'home',
    title: t('Home'),
    groups: [
      {
        id: 'draw',
        title: t('Draw'),
        orientation: 'row',
        enableGroupOverflow: false,
        priority: 1,
        footerMenuItems: [
          {
            id: 'draw-spline',
            type: 'button',
            hideLabel: true,
            size: 'small',
            props: { icon: DataLine },
          },
          {
            id: 'draw-xline',
            type: 'button',
            hideLabel: true,
            size: 'small',
            props: { icon: Operation },
          },
          {
            id: 'draw-ray',
            type: 'button',
            hideLabel: true,
            size: 'small',
            props: { icon: Position },
          },
        ],
        collections: [
          {
            id: 'draw-primary',
            layout: 'row',
            items: [
              {
                id: 'draw-line',
                type: 'button',
                label: t('Line'),
                size: 'large',
                props: { icon: Minus, onClick: () => { CommandStack.execute("line")} },
              },
              {
                id: 'draw-polyline',
                type: 'button',
                label: t('Polyline'),
                size: 'large',
                props: { icon: Connection },
              },
              {
                id: 'draw-circle',
                type: 'dropdown',
                label: t('Circle'),
                size: 'large',
                props: {
                  icon: CirclePlus,
                  options: [
                    {
                      label: t('Center, Radius'),
                      value: 'circle-center-radius',
                      icon: CirclePlus,
                    },
                    {
                      label: t('Center, Diameter'),
                      value: 'circle-center-diameter',
                      icon: Aim,
                    },
                    {
                      label: t('2-Point'),
                      value: 'circle-two-point',
                      icon: Connection,
                    },
                    {
                      label: t('3-Point'),
                      value: 'circle-three-point',
                      icon: DataLine,
                    },
                    {
                      label: t('Tangent, Tangent, Radius'),
                      value: 'circle-tan-tan-radius',
                      icon: Operation,
                    },
                    {
                      label: t('Tangent, Tangent, Tangent'),
                      value: 'circle-tan-tan-tan',
                      icon: MagicStick,
                    },
                  ],
                },
              },
            ],
          },
          {
            id: 'draw-secondary',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'draw-rectangle',
                type: 'dropdown',
                tooltip: t('Rectangle'),
                hideLabel: true,
                size: 'small',
                props: {
                  icon: FullScreen,
                  options: [
                    {
                      label: t('Rectangle'),
                      value: 'rectangle',
                      icon: FullScreen,
                    },
                    {
                      label: t('2-Point Rectangle'),
                      value: 'rectangle-two-point',
                      icon: Crop,
                    },
                    { label: t('Polygon'), value: 'polygon', icon: EditPen },
                  ],
                },
              },
              {
                id: 'draw-ellipse',
                type: 'button',
                tooltip: t('Ellipse'),
                hideLabel: true,
                size: 'small',
                props: { icon: Aim },
              },
              {
                id: 'draw-hatch',
                type: 'button',
                tooltip: t('Hatch'),
                hideLabel: true,
                size: 'small',
                props: { icon: MagicStick },
              },
            ],
          },
        ],
      },
      {
        id: 'clipboard',
        title: t('Clipboard'),
        orientation: 'column',
        enableGroupOverflow: true,
        priority: 10,
        launcher: true,
        showLauncherIcon: true,
        collections: [
          {
            id: 'clipboard-left',
            layout: 'row',
            items: [
              {
                id: 'paste',
                type: 'button',
                label: t('Paste'),
                size: 'large',
                keyTip: 'V',
                props: { icon: Files },
              },
            ],
          },
          {
            id: 'clipboard-right',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'cut',
                type: 'button',
                label: t('Cut'),
                size: 'small',
                keyTip: 'X',
                props: { icon: Scissor,onClick: () => { CommandStack.execute("move")}, },
                
              },
              {
                id: 'copy',
                type: 'button',
                label: t('Copy'),
                size: 'small',
                keyTip: 'C',
                props: { icon: CopyDocument },
              },
              {
                id: 'format-painter',
                type: 'button',
                label: t('Format Painter'),
                size: 'small',
                keyTip: 'FP',
                props: { icon: Brush },
              },
            ],
          },
        ],
      },
      {
        id: 'font',
        title: t('Font'),
        orientation: 'row',
        priority: 20,
        collections: [
          {
            id: 'font-main',
            layout: 'column',
            items: [
              {
                id: 'font-family',
                type: 'comboBox',
                label: t('Font Family'),
                keyTip: 'FF',
                props: {
                  options: [
                    { label: t('Cambria'), value: 'cambria' },
                    { label: t('Calibri'), value: 'calibri' },
                    { label: t('Arial'), value: 'arial' },
                  ],
                },
              },
              {
                id: 'font-size',
                type: 'comboBox',
                label: t('Font Size'),
                keyTip: 'FS',
                props: {
                  options: [
                    { label: t('11'), value: 11 },
                    { label: t('12'), value: 12 },
                    { label: t('14'), value: 14 },
                  ],
                },
              },
              {
                id: 'font-color',
                type: 'colorPicker',
                label: t('Font Color'),
                keyTip: 'FC',
              },
            ],
          },
        ],
      },
      {
        id: 'editing',
        title: t('Editing'),
        orientation: 'row',
        enableGroupOverflow: true,
        priority: 80,
        collections: [
          {
            id: 'editing-actions',
            layout: 'column',
            rows: 2,
            items: [
              {
                id: 'find-replace',
                type: 'buttonGroup',
                keyTip: 'FD',
                props: {
                  options: [
                    {
                      label: t('Find'),
                      value: 'find',
                      icon: Search,
                      tooltip: t('Find'),
                    },
                    {
                      label: t('Replace'),
                      value: 'replace',
                      icon: EditPen,
                      tooltip: t('Replace'),
                    },
                  ],
                },
              },
              {
                id: 'select',
                type: 'dropdown',
                label: t('Select'),
                props: {
                  icon: Pointer,
                  options: [
                    { label: t('Select All'), value: 'all' },
                    { label: t('Select Objects'), value: 'objects' },
                  ],
                },
              },
            ],
          },
        ],
      },
      {
        id: 'layer',
        title: t('Layer'),
        enableGroupOverflow: true,
        priority: 90,
        collections: [
          {
            id: 'layer-left',
            layout: 'row',
            items: [
              {
                id: 'layer-properties',
                type: 'button',
                label: t('Layer Properties'),
                size: 'large',
                props: {
                  icon: Brush,
                  labelWrapLines: 2,
                  labelWrapWidth: 90,
                },
              },
            ],
          },
          {
            id: 'layer-main',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'layer-select',
                type: 'comboBox',
                size: 'small',
                tooltip: t('Layer List'),
                props: {
                  width: 'full',
                  emitValueOnChange: true,
                  modelValue: 'layer-0',
                  options: [
                    { label: t('0'), value: 'layer-0' },
                    { label: t('Defpoints'), value: 'layer-defpoints' },
                    { label: t('Walls'), value: 'layer-walls' },
                    { label: t('Doors'), value: 'layer-doors' },
                    { label: t('Dimensions'), value: 'layer-dimensions' },
                  ],
                },
              },
              {
                id: 'layer-actions-primary',
                type: 'buttonGroup',
                hideLabel: true,
                size: 'small',
                props: {
                  wrap: false,
                  buttonSize: 'small',
                  options: [
                    {
                      label: t(''),
                      value: 'layer-off',
                      icon: Moon,
                      tooltip: t('Layer Off'),
                    },
                    {
                      label: t(''),
                      value: 'layer-isolate',
                      icon: Aim,
                      tooltip: t('Isolate'),
                    },
                    {
                      label: t(''),
                      value: 'layer-freeze',
                      icon: Crop,
                      tooltip: t('Freeze Layer'),
                    },
                    {
                      label: t(''),
                      value: 'layer-lock',
                      icon: Scissor,
                      tooltip: t('Lock Layer'),
                    },
                    {
                      label: t('Set Current'),
                      value: 'layer-set-current',
                      icon: Position,
                      tooltip: t('Set Current'),
                    },
                  ],
                },
              },
              {
                id: 'layer-actions-secondary',
                type: 'buttonGroup',
                hideLabel: true,
                size: 'small',
                props: {
                  wrap: false,
                  buttonSize: 'small',
                  options: [
                    {
                      label: t(''),
                      value: 'layer-on',
                      icon: Sunny,
                      tooltip: t('Layer On'),
                    },
                    {
                      label: t(''),
                      value: 'layer-unisolate',
                      icon: Pointer,
                      tooltip: t('Unisolate'),
                    },
                    {
                      label: t(''),
                      value: 'layer-thaw',
                      icon: MagicStick,
                      tooltip: t('Thaw Layer'),
                    },
                    {
                      label: t(''),
                      value: 'layer-unlock',
                      icon: EditPen,
                      tooltip: t('Unlock Layer'),
                    },
                    {
                      label: t('Layer Restore'),
                      value: 'layer-restore',
                      icon: DataLine,
                      tooltip: t('Layer Restore'),
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      {
        id: 'layer',
        title: t('显示'),
        enableGroupOverflow: true,
        priority: 90,
        collections: [
          {
            id: 'layer-left',
            layout: 'row',
            items: [
              {
                id: 'view',
                type: 'buttonGroup',

                props: {
                  selection: 'single',
                  options: [
                    {
                      label: t('2D'),
                      value: '2D',
                      tooltip: t('show view in 2D'),
                      selected: viewStore.is2D,
                      onClick: () => {
                        const viewport = getCurrViewport()
                        if (viewport) {
                          viewport.show2d()

                        }
                      },
                    },
                    {
                      label: t('3D'),
                      value: '3D',
                      tooltip: t('show view in 3D'),
                      selected: !viewStore.is2D,
                      onClick: () => {
                        const viewport = getCurrViewport()
                        if (viewport) {
                          viewport.show3d()

                        }
                      },
                    },
                  ],
                }
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'custom',
    title: t('Custom'),
    groups: [
      {
        id: 'entity-properties',
        title: t('Entity Properties'),
        orientation: 'row',
        width: 220,
        priority: 20,
        collections: [
          {
            id: 'entity-properties-main',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'entity-color',
                type: 'custom',
                size: 'small',
                props: {
                  component: MlDemoColorDropdown,
                  componentProps: {
                    title: t('Color'),
                    modelValue: entityColor.value,
                    options: cadColorOptions.value,
                  },
                },
              },
              {
                id: 'entity-line-type',
                type: 'custom',
                size: 'small',
                props: {
                  component: MlDemoLineTypeDropdown,
                  componentProps: {
                    title: t('Line Type'),
                    modelValue: entityLineType.value,
                    options: cadLineTypeOptions.value,
                  },
                },
              },
              {
                id: 'entity-line-weight',
                type: 'custom',
                size: 'small',
                props: {
                  component: MlDemoLineWeightDropdown,
                  componentProps: {
                    title: t('Line Weight'),
                    modelValue: entityLineWeight.value,
                    options: cadLineWeightOptions.value,
                  },
                },
              },
            ],
          },
        ],
      },
      {
        id: 'pattern',
        title: t('Pattern'),
        orientation: 'row',
        priority: 25,
        collections: [
          {
            id: 'pattern-main',
            layout: 'row',
            items: [
              {
                id: 'hatch-pattern',
                type: 'custom',
                label: t('Hatch Pattern'),
                size: 'large',
                props: {
                  component: MlDemoHatchButton,
                  componentProps: {
                    title: t('Hatch Pattern'),
                    modelValue: hatchPattern.value,
                    options: cadHatchOptions.value,
                  },
                },
              },
            ],
          },
        ],
      },
      {
        id: 'modify',
        title: t('Modify'),
        orientation: 'row',
        priority: 30,
        width: 150,
        collections: [
          {
            id: 'modify-main',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'array-count',
                type: 'inputNumber',
                label: t('Array Count'),
                tooltip: t('Array Count'),
                size: 'small',
                props: {
                  width: 'full',
                  prefixLabel: 'Count',
                  prefixIcon: CirclePlus,
                  min: 1,
                  max: 12,
                  step: 1,
                  controlsPosition: 'right',
                  emitValueOnChange: true,
                  modelValue: arrayCount.value,
                },
              },
              {
                id: 'array-spacing',
                type: 'inputNumber',
                label: t('Array Spacing'),
                tooltip: t('Array Spacing'),
                size: 'small',
                props: {
                  width: 'full',
                  prefixLabel: 'Spacing',
                  min: 0,
                  max: 100,
                  step: 0.5,
                  precision: 1,
                  controlsPosition: 'right',
                  modelValue: arraySpacing.value,
                },
              },
              {
                id: 'array-angle',
                type: 'inputNumber',
                label: t('Array Angle'),
                tooltip: t('Array Angle'),
                size: 'small',
                props: {
                  width: 'full',
                  prefixLabel: 'Angle',
                  prefixIcon: Operation,
                  min: -180,
                  max: 180,
                  step: 15,
                  modelValue: arrayAngle.value,
                },
              },
            ],
          },
        ],
      },
      {
        id: 'styles',
        title: t('Styles'),
        orientation: 'row',
        priority: 35,
        collections: [
          {
            id: 'styles-main',
            layout: 'row',
            items: [
              {
                id: 'visual-style-gallery',
                type: 'gallery',
                size: 'large',
                props: {
                  inlineItemLimit: 4,
                  modelValue: visualStyle.value,
                  collapsed: isVisualStyleGalleryCollapsed.value,
                  categories: [
                    {
                      id: 'visual-styles',
                      title: t('Visual Styles'),
                      items: [
                        {
                          id: 'visual-style-clean',
                          label: t('Clean'),
                          icon: Sunny,
                        },
                        {
                          id: 'visual-style-muted',
                          label: t('Muted'),
                          icon: Moon,
                        },
                        {
                          id: 'visual-style-blueprint',
                          label: t('Blueprint'),
                          icon: DataLine,
                        },
                        {
                          id: 'visual-style-presentation',
                          label: t('Presentation'),
                          icon: FullScreen,
                        },
                        {
                          id: 'visual-style-wireframe',
                          label: t('Wireframe'),
                          icon: Connection,
                        },
                        {
                          id: 'visual-style-conceptual',
                          label: t('Conceptual'),
                          icon: MagicStick,
                        },
                        {
                          id: 'visual-style-shaded',
                          label: t('Shaded'),
                          icon: Brush,
                        },
                        {
                          id: 'visual-style-realistic',
                          label: t('Realistic'),
                          icon: Aim,
                        },
                        {
                          id: 'visual-style-sketch',
                          label: t('Sketch'),
                          icon: EditPen,
                        },
                        {
                          id: 'visual-style-xray',
                          label: t('X-Ray'),
                          icon: Search,
                        },
                        {
                          id: 'visual-style-section',
                          label: t('Section'),
                          icon: Crop,
                        },
                        {
                          id: 'visual-style-monochrome',
                          label: t('Monochrome'),
                          icon: Operation,
                        },
                        {
                          id: 'visual-style-hidden-line',
                          label: t('Hidden Line'),
                          icon: Files,
                        },
                        {
                          id: 'visual-style-silhouette',
                          label: t('Silhouette'),
                          icon: Pointer,
                        },
                        {
                          id: 'visual-style-edge-only',
                          label: t('Edge Only'),
                          icon: Scissor,
                        },
                        {
                          id: 'visual-style-inspection',
                          label: t('Inspection'),
                          icon: Search,
                        },
                        {
                          id: 'visual-style-detail',
                          label: t('Detail'),
                          icon: CopyDocument,
                        },
                        { id: 'visual-style-flat', label: t('Flat'), icon: Minus },
                        {
                          id: 'visual-style-material',
                          label: t('Material'),
                          icon: Brush,
                        },
                        {
                          id: 'visual-style-shadowed',
                          label: t('Shadowed'),
                          icon: Moon,
                        },
                        {
                          id: 'visual-style-clay',
                          label: t('Clay'),
                          icon: CirclePlus,
                        },
                        {
                          id: 'visual-style-analysis',
                          label: t('Analysis'),
                          icon: DataLine,
                        },
                      ],
                    },
                  ],
                },
              },
              {
                id: 'inline-limit-demo-gallery',
                type: 'gallery',
                label: t('Inline limit demo'),
                size: 'large',
                props: {
                  inlineItemLimit: 4,
                  modelValue: inlineLimitDemoStyle.value,
                  categories: [
                    {
                      id: 'inline-limit-demo',
                      title: t('2 items, inline limit 4'),
                      items: [
                        { id: 'limit-demo-a', label: t('Option A'), icon: Sunny },
                        { id: 'limit-demo-b', label: t('Option B'), icon: Moon },
                      ],
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'share',
    title: t('Share'),
    groups: [],
  },
  {
    id: 'ai',
    title: t('AI'),
    groups: [],
  },
  {
    id: 'create-tools',
    title: t('Create Object'),
    visible: createContextOpen.value,
    contextual: true,
    contextualMode: 'exclusive',
    contextualTitle: t('Creation Tools'),
    contextualColor: '#5bb8a9',
    groups: [
      {
        id: 'create-options',
        title: t('Create Options'),
        enableGroupOverflow: false,
        collections: [
          {
            id: 'create-options-main',
            layout: 'row',
            items: [
              {
                id: 'create-orthogonal',
                type: 'toggle',
                label: t('Ortho'),
                size: 'large',
                props: { activeIcon: Aim, inactiveIcon: Pointer },
              },
              {
                id: 'create-confirm',
                type: 'button',
                label: t('Confirm'),
                size: 'large',
                props: { icon: Position },
              },
            ],
          },
        ],
      },
      {
        id: 'create-close',
        title: t('Close'),
        priority: 1,
        enableGroupOverflow: false,
        collections: [
          {
            id: 'create-close-main',
            layout: 'row',
            items: [
              {
                id: 'close-contextual',
                type: 'button',
                label: t('Close'),
                size: 'large',
                props: { icon: Close },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'chart-tools',
    title: t('Chart Design'),
    visible: selectionContextOpen.value,
    contextual: true,
    contextualMode: 'selection',
    contextualColor: '#eebe77',
    groups: [
      {
        id: 'chart-style',
        title: t('Chart Style'),
        collections: [
          {
            id: 'chart-c1',
            layout: 'row',
            items: [
              {
                id: 'chart-add-element',
                type: 'button',
                label: t('Add Chart Element'),
                size: 'large',
                props: {
                  icon: CirclePlus,
                  labelWrapLines: 2,
                  labelWrapWidth: 90,
                },
              },
              {
                id: 'chart-quick-layout',
                type: 'button',
                label: t('Quick Layout'),
                size: 'large',
                props: {
                  icon: MagicStick,
                  labelWrapLines: 2,
                  labelWrapWidth: 90,
                },
              },
              {
                id: 'chart-switch-row-column',
                type: 'button',
                label: t('Switch Row/Column'),
                size: 'large',
                props: {
                  icon: Operation,
                  labelWrapLines: 2,
                  labelWrapWidth: 90,
                },
              },
              {
                id: 'chart-select-data',
                type: 'button',
                label: t('Select Data'),
                size: 'large',
                props: {
                  icon: Files,
                  labelWrapLines: 2,
                  labelWrapWidth: 90,
                },
              },
            ],
          },
        ],
      },
      {
        id: 'chart-close',
        title: t('Close'),
        priority: 1,
        enableGroupOverflow: false,
        collections: [
          {
            id: 'chart-close-main',
            layout: 'row',
            items: [
              {
                id: 'close-contextual',
                type: 'button',
                label: t('Close'),
                size: 'large',
                props: { icon: Close },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'settings',
    title: t('Settings'),
    groups: [
      {
        id: 'appearance',
        title: t('Appearance'),
        orientation: 'row',
        enableGroupOverflow: true,
        priority: 85,
        collections: [
          {
            id: 'appearance-controls',
            layout: 'column',
            rows: 3,
            items: [
              {
                id: 'theme',
                type: 'segmented',
                label: t('Theme'),
                hideLabel: true,
                props: {
                  modelValue: theme.value === 'dark' ? 'theme-dark' : 'theme-light',
                  options: [
                    {
                      label: t('Light'),
                      value: 'theme-light',
                      icon: Sunny,
                      tooltip: t('Use light color theme'),
                    },
                    {
                      label: t('Dark'),
                      value: 'theme-dark',
                      icon: Moon,
                      tooltip: t('Use dark color theme'),
                    },
                  ],
                },
              },
              {
                id: 'ribbon-size',
                type: 'segmented',
                label: t('Ribbon Size'),
                hideLabel: true,
                props: {
                  modelValue: `size-${ribbonSize.value}`,
                  options: [
                    {
                      label: t('Large'),
                      value: 'size-large',
                      tooltip: t('Large ribbon controls and labels'),
                    },
                    {
                      label: t('Default'),
                      value: 'size-default',
                      tooltip: t('Default ribbon control size'),
                    },
                    {
                      label: t('Small'),
                      value: 'size-small',
                      tooltip: t('Compact ribbon controls and labels'),
                    },
                  ],
                },
              },
              {
                id: 'grid-snap',
                type: 'toggle',
                label: t('Grid Snap'),
                props: {
                  modelValue: gridSnap.value,
                  activeValue: 'grid-snap-on',
                  inactiveValue: 'grid-snap-off',
                  activeIcon: Aim,
                  inactiveIcon: Pointer,
                },
              },
            ],
          },
        ],
      },
    ],
  },
])

const zhCNMap: Record<string, string> = {
  Home: '开始',
  Custom: '自定义',
  AI: 'AI',

  Settings: '设置',
  'Chart Design': '图表设计',
  'Create Object': '创建对象',
  'Creation Tools': '创建工具',
  'Chart Tools': '图表工具',
  Draw: '绘图',
  Clipboard: '剪贴板',
  Font: '字体',
  Editing: '编辑',
  Appearance: '外观',
  Layer: '图层',
  'Layer List': '图层下拉列表框',
  'Layer Off': '关闭图层',
  Isolate: '隔离',
  'Freeze Layer': '冻结图层',
  'Lock Layer': '锁定图层',
  'Set Current': '置为当前',
  'Layer On': '图层全开',
  Unisolate: '取消隔离',
  'Thaw Layer': '解冻图层',
  'Unlock Layer': '解锁图层',
  'Layer Restore': '图层恢复',
  'Layer Properties': '图层特性',
  'Entity Properties': '对象属性',
  'Chart Style': '图表样式',
  'Add Chart Element': '添加图表元素',
  'Quick Layout': '快速布局',
  'Switch Row/Column': '切换行/列',
  'Select Data': '选择数据',
  'Create Options': '创建选项',
  Close: '关闭',
  Ortho: '正交',
  Confirm: '确认',
  Color: '颜色',
  'Line Type': '线型',
  'Line Weight': '线宽',
  Pattern: '图案',
  Modify: '修改',
  Styles: '样式',
  'Inline limit demo': '内联上限演示',
  '2 items, inline limit 4': '2 项，内联上限 4',
  'Option A': '选项 A',
  'Option B': '选项 B',
  'Hatch Pattern': '填充图案',
  'Array Count': '阵列数量',
  'Array Spacing': '阵列间距',
  'Array Angle': '阵列角度',
  'Visual Styles': '视觉样式',
  Clean: '清爽',
  Muted: '柔和',
  Blueprint: '蓝图',
  Presentation: '演示',
  ByLayer: '随层',
  Red: '红色',
  Yellow: '黄色',
  Green: '绿色',
  Cyan: '青色',
  Blue: '蓝色',
  Magenta: '洋红',
  Continuous: '连续',
  Dashed: '虚线',
  Hidden: '隐藏线',
  Center: '中心线',
  Solid: '实体',
  Grid: '网格',
  Cross: '交叉',
  Brick: '砖块',
  Line: '直线',
  Polyline: '多段线',
  Circle: '圆',
  'Center, Radius': '圆心，半径',
  'Center, Diameter': '圆心，直径',
  '2-Point': '两点',
  '3-Point': '三点',
  'Tangent, Tangent, Radius': '相切、相切、半径',
  'Tangent, Tangent, Tangent': '相切、相切、相切',
  Rectangle: '矩形',
  '2-Point Rectangle': '两点矩形',
  Polygon: '多边形',
  Ellipse: '椭圆',
  Hatch: '填充',
  Paste: '粘贴',
  Cut: '剪切',
  Copy: '复制',
  'Format Painter': '格式刷',
  Find: '查找',
  Replace: '替换',
  Select: '选择',
  'Select All': '全选',
  'Select Objects': '选择对象',
  'Font Family': '字体',
  'Font Size': '字号',
  'Font Color': '字体颜色',
  Shapes: '形状',
  Colors: '颜色',
  Theme: '主题',
  'Ribbon Size': 'Ribbon 尺寸',
  'Grid Snap': '栅格捕捉',
  Light: '浅色',
  Dark: '深色',
  Large: '大',
  Default: '默认',
  Small: '小',
  'Use light color theme': '使用浅色主题',
  'Use dark color theme': '使用深色主题',
  'Large ribbon controls and labels': '大号 Ribbon 控件与标签',
  'Default ribbon control size': '默认 Ribbon 控件尺寸',
  'Compact ribbon controls and labels': '紧凑 Ribbon 控件与标签',
  'Press Alt to show Key Tips.': '按 Alt 显示快捷提示。',
  'Try V / X / C / F then P on Home tab.':
    '在“开始”页签尝试 V / X / C / F 再按 P。',
  'Last command:': '最后命令：',
  'Current language:': '当前语言：',
  'Ribbon state:': 'Ribbon 状态：',
  Enabled: '已启用',
  Disabled: '已禁用',
  'Disable Ribbon': '禁用 Ribbon',
  'Enable Ribbon': '启用 Ribbon',
  'Show Create Context': '显示创建上下文',
  'Show Selection Context': '显示选择上下文',
  'Set Gallery Current': '设置图库当前项',
  Command: '命令',
  New: '新建',
  Open: '打开',
  Save: '保存',
  Info: '信息',
  Print: '打印',
  Share: '共享',
  'Document info': '文档信息',
  'Print settings': '打印设置',
  'Sharing options': '共享选项',
  English: '英文',
  中文: '中文',
  Defpoints: '定义点',
  Walls: '墙体',
  Doors: '门',
  Dimensions: '标注',
  'This whole area is rendered from the `#backstage` slot.':
    '整个区域由 `#backstage` 插槽渲染。',
}

const translate = (value?: string) => {
  if (!value) return value
  if (language.value !== 'zh-CN') return value
  return zhCNMap[value] ?? value
}

const cadColorOptions = computed<MlDemoCadDropdownOption[]>(() => [
  {
    value: 'bylayer',
    label: translate('ByLayer') ?? 'ByLayer',
    swatch: '#7b8794',
    command: 'entity-color-bylayer',
  },
  {
    value: 'red',
    label: translate('Red') ?? 'Red',
    swatch: '#d64541',
    command: 'entity-color-red',
  },
  {
    value: 'yellow',
    label: translate('Yellow') ?? 'Yellow',
    swatch: '#f2c94c',
    command: 'entity-color-yellow',
  },
  {
    value: 'green',
    label: translate('Green') ?? 'Green',
    swatch: '#27ae60',
    command: 'entity-color-green',
  },
  {
    value: 'cyan',
    label: translate('Cyan') ?? 'Cyan',
    swatch: '#00acc1',
    command: 'entity-color-cyan',
  },
  {
    value: 'blue',
    label: translate('Blue') ?? 'Blue',
    swatch: '#2f80ed',
    command: 'entity-color-blue',
  },
  {
    value: 'magenta',
    label: translate('Magenta') ?? 'Magenta',
    swatch: '#bb6bd9',
    command: 'entity-color-magenta',
  },
])

const cadLineTypeOptions = computed<MlDemoCadDropdownOption[]>(() => [
  {
    value: 'bylayer',
    label: translate('ByLayer') ?? 'ByLayer',
    pattern: 'solid',
    command: 'entity-line-type-bylayer',
  },
  {
    value: 'continuous',
    label: translate('Continuous') ?? 'Continuous',
    pattern: 'solid',
    command: 'entity-line-type-continuous',
  },
  {
    value: 'dashed',
    label: translate('Dashed') ?? 'Dashed',
    pattern: 'dashed',
    command: 'entity-line-type-dashed',
  },
  {
    value: 'hidden',
    label: translate('Hidden') ?? 'Hidden',
    pattern: 'hidden',
    command: 'entity-line-type-hidden',
  },
  {
    value: 'center',
    label: translate('Center') ?? 'Center',
    pattern: 'center',
    command: 'entity-line-type-center',
  },
])

const cadLineWeightOptions = computed<MlDemoCadDropdownOption[]>(() => [
  {
    value: 'default',
    label: translate('Default') ?? 'Default',
    weight: 2,
    command: 'entity-line-weight-default',
  },
  {
    value: '0.13',
    label: '0.13 mm',
    weight: 1,
    command: 'entity-line-weight-0.13',
  },
  {
    value: '0.25',
    label: '0.25 mm',
    weight: 2,
    command: 'entity-line-weight-0.25',
  },
  {
    value: '0.35',
    label: '0.35 mm',
    weight: 3,
    command: 'entity-line-weight-0.35',
  },
  {
    value: '0.50',
    label: '0.50 mm',
    weight: 4,
    command: 'entity-line-weight-0.50',
  },
  {
    value: '0.70',
    label: '0.70 mm',
    weight: 5,
    command: 'entity-line-weight-0.70',
  },
])

const cadHatchOptions = computed(() => [
  {
    value: 'solid',
    label: translate('Solid') ?? 'Solid',
    pattern: 'solid',
    command: 'hatch-pattern-solid',
  },
  {
    value: 'ansi31',
    label: 'ANSI31',
    pattern: 'ansi31',
    command: 'hatch-pattern-ansi31',
  },
  {
    value: 'ansi37',
    label: 'ANSI37',
    pattern: 'ansi37',
    command: 'hatch-pattern-ansi37',
  },
  {
    value: 'grid',
    label: translate('Grid') ?? 'Grid',
    pattern: 'grid',
    command: 'hatch-pattern-grid',
  },
  {
    value: 'cross',
    label: translate('Cross') ?? 'Cross',
    pattern: 'cross',
    command: 'hatch-pattern-cross',
  },
  {
    value: 'brick',
    label: translate('Brick') ?? 'Brick',
    pattern: 'brick',
    command: 'hatch-pattern-brick',
  },
])
let drawingNumber = 1;

const drawings = [ "wall.dwg.pb","Drawing4.dxf.pb", "S70-04 通信电缆敷设图.dxf.pb"] //, box.dwg, glow.dxf
//TODO: 目前的做法是每次新建一个tab就加载一个dwg文件，后续可以改成下载好文件后再加载，或者新建tab时先不加载文件，等用户切换到该tab时再加载
const openLocalDrawing = () => {
  drawingNumber++
  const drawingName = drawings[(drawingNumber - 1) % 2]
  const file = new File([""], drawingName)
  addDrawingTab(file, drawingName)
}
const { files, open, reset, onCancel, onChange } = useFileDialog({
  accept: '.dwg,.dxf', // Set to accept only image files
  directory: false, // Select directories instead of files if set true
  multiple: false,
})

onChange((files) => {
  const file = files?.item(0)
  if (file) {
    addDrawingTab(file, file.name)
    reset()
  }

})


const fileMenuItems = computed(() => [
  { id: 'new', label: translate('New') ?? 'New' },
  { id: 'open', label: translate('Open') ?? 'Open' , onClick:open},
  { id: 'openlocal', label: translate('Open Local') ?? '打开文件-本地测试用', onClick:openLocalDrawing },
  { id: 'save', label: translate('Save') ?? 'Save' },
])

const backstageItems = computed(() => [
  {
    id: 'info',
    label: translate('Info') ?? 'Info',
    description: translate('Document info') ?? 'Document info',
  },
  {
    id: 'print',
    label: translate('Print') ?? 'Print',
    description: translate('Print settings') ?? 'Print settings',
  },
  {
    id: 'share',
    label: translate('Share') ?? 'Share',
    description: translate('Sharing options') ?? 'Sharing options',
  },
])

const ribbonTexts = computed<RibbonLocaleTexts>(() => {
  if (language.value === 'zh-CN') {
    return {
      layoutSwitcherTooltip: '切换 Ribbon 布局',
      minimizeTooltip: '最小化 Ribbon',
      keyTipsToggleText: '快捷提示',
      overflowTriggerAriaLabel: '打开溢出分组',
      groupOverflowTriggerAriaLabel: '打开分组菜单',
      fileMenuLabel: '文件',
      fileMenuOpenBackstageLabel: '打开后台视图',
      backstageBackLabel: '返回',
      backstageTitle: '后台视图',
      backstageDescription: '在这里管理文档与设置。',
      keyTipsSequencePrefix: '按键序列：',
      keyTipsEmptySequence: '无按键序列',
      galleryPreviewFallback: '预览不可用',
    }
  }

  return {}
})

const languageOptions = computed(() => [
  { value: 'en-US', label: translate('English') ?? 'English' },
  { value: 'zh-CN', label: translate('中文') ?? '中文' },
])

const uiTexts = computed(() => ({
  keyTipHint:
    translate('Press Alt to show Key Tips.') ?? 'Press Alt to show Key Tips.',
  sequenceHint:
    translate('Try V / X / C / F then P on Home tab.') ??
    'Try V / X / C / F then P on Home tab.',
  lastCommand: translate('Last command:') ?? 'Last command:',
  currentLanguage: translate('Current language:') ?? 'Current language:',
  ribbonState: translate('Ribbon state:') ?? 'Ribbon state:',
  enabled: translate('Enabled') ?? 'Enabled',
  disabled: translate('Disabled') ?? 'Disabled',
  disableRibbon: translate('Disable Ribbon') ?? 'Disable Ribbon',
  enableRibbon: translate('Enable Ribbon') ?? 'Enable Ribbon',
  showCreateContext: translate('Show Create Context') ?? 'Show Create Context',
  showSelectionContext:
    translate('Show Selection Context') ?? 'Show Selection Context',
  setGalleryCurrent: translate('Set Gallery Current') ?? 'Set Gallery Current',
  commandLabel: translate('Command') ?? 'Command',
  backstageMeta:
    translate('This whole area is rendered from the `#backstage` slot.') ??
    'This whole area is rendered from the `#backstage` slot.',
}))

function syncViewportWidth() {
  viewportWidth.value = window.innerWidth
}

onMounted(() => {
  syncViewportWidth()
  window.addEventListener('resize', syncViewportWidth)
})

onUnmounted(() => {
  window.removeEventListener('resize', syncViewportWidth)
})

watch(
  theme,
  // Keep root html classes in sync so css variables can switch themes immediately.
  (value) => {
    document.documentElement.classList.toggle('dark', value === 'dark')
    document.documentElement.classList.toggle('ml-theme-dark', value === 'dark')
    document.documentElement.classList.toggle(
      'ml-theme-light',
      value === 'light',
    )
  },
  { immediate: true },
)

/**
 * Displays the last executed ribbon command in the demo.
 * @param payload Ribbon click payload.
 */
function onRibbonItemClick(payload: {
  tabId: string
  groupId: string
  itemId: string
}) {
  if (payload.groupId === 'modify') {
    const nextArrayCount = Number(payload.itemId)
    if (Number.isInteger(nextArrayCount)) arrayCount.value = nextArrayCount
  }
  if (payload.groupId === 'styles') {
    if (
      payload.itemId === 'limit-demo-a' ||
      payload.itemId === 'limit-demo-b'
    ) {
      inlineLimitDemoStyle.value = payload.itemId
    } else {
      visualStyle.value = payload.itemId
    }
  }

  switch (payload.itemId) {
    case 'close-contextual':
      closeContextualTab(payload.tabId)
      break
    case 'theme-light':
      theme.value = 'light'
      break
    case 'theme-dark':
      theme.value = 'dark'
      break
    case 'size-large':
      ribbonSize.value = 'large'
      break
    case 'size-default':
      ribbonSize.value = 'default'
      break
    case 'size-small':
      ribbonSize.value = 'small'
      break
    case 'grid-snap-on':
      gridSnap.value = true
      break
    case 'grid-snap-off':
      gridSnap.value = false
      break
    case 'entity-color-bylayer':
      entityColor.value = 'bylayer'
      break
    case 'entity-color-red':
      entityColor.value = 'red'
      break
    case 'entity-color-yellow':
      entityColor.value = 'yellow'
      break
    case 'entity-color-green':
      entityColor.value = 'green'
      break
    case 'entity-color-cyan':
      entityColor.value = 'cyan'
      break
    case 'entity-color-blue':
      entityColor.value = 'blue'
      break
    case 'entity-color-magenta':
      entityColor.value = 'magenta'
      break
    case 'entity-line-type-bylayer':
      entityLineType.value = 'bylayer'
      break
    case 'entity-line-type-continuous':
      entityLineType.value = 'continuous'
      break
    case 'entity-line-type-dashed':
      entityLineType.value = 'dashed'
      break
    case 'entity-line-type-hidden':
      entityLineType.value = 'hidden'
      break
    case 'entity-line-type-center':
      entityLineType.value = 'center'
      break
    case 'entity-line-weight-default':
      entityLineWeight.value = 'default'
      break
    case 'entity-line-weight-0.13':
      entityLineWeight.value = '0.13'
      break
    case 'entity-line-weight-0.25':
      entityLineWeight.value = '0.25'
      break
    case 'entity-line-weight-0.35':
      entityLineWeight.value = '0.35'
      break
    case 'entity-line-weight-0.50':
      entityLineWeight.value = '0.50'
      break
    case 'entity-line-weight-0.70':
      entityLineWeight.value = '0.70'
      break
    case 'hatch-pattern-solid':
      hatchPattern.value = 'solid'
      break
    case 'hatch-pattern-ansi31':
      hatchPattern.value = 'ansi31'
      break
    case 'hatch-pattern-ansi37':
      hatchPattern.value = 'ansi37'
      break
    case 'hatch-pattern-grid':
      hatchPattern.value = 'grid'
      break
    case 'hatch-pattern-cross':
      hatchPattern.value = 'cross'
      break
    case 'hatch-pattern-brick':
      hatchPattern.value = 'brick'
      break
  }

  lastCommand.value = `${payload.tabId}/${payload.groupId}/${payload.itemId}`
  ElMessage({
    type: 'success',
    message: `${uiTexts.value.commandLabel}: ${lastCommand.value}`,
    duration: 1500,
    showClose: true,
  })
}

function closeContextualTab(tabId = activeTab.value) {
  if (tabId === 'create-tools') createContextOpen.value = false
  if (tabId === 'chart-tools') selectionContextOpen.value = false
  if (activeTab.value === tabId) activeTab.value = 'home'
}
const handleTabClick = (pane: TabsPaneContext, ev: Event) => {
  //console.log('Tab clicked:', tab);
  // 在这里处理点击事件，例如：根据标签页获取数据等。
}
interface DrawingTab {
  label: string
  name: number
  file: File
}
const drawingTabs = ref<DrawingTab[]>([])

const handleTabsEdit = (
  targetName: TabPaneName | undefined,
  action: 'remove' | 'add',
) => {
  if (action === 'add') {
    const drawingName = "Drawing4.dwg"
    const file = new File([""], "adc89e4c07dbf46a417a1c40693657f2bb9c4e4e931d75b2d2cb27f4f0d53f9d")
    addDrawingTab(file, drawingName)

  } else if (action === 'remove') {
    const index = drawingTabs.value.findIndex(
      (tab) => tab.name === targetName,

    )
    const n = drawingTabs.value.length

    //显示前一个tab

    if (n > 1) {
      const prev = (index + n - 1) % n
      activeDrawingTab.value = drawingTabs.value[prev].name
    } else {
      activeDrawingTab.value = 1
    }

    drawingTabs.value.splice(index, 1);
  }
}
let drawingIndex = 2;
const activeDrawingTab = ref(1)
const addDrawingTab = (file: File, filename: string) => {
  drawingIndex++
  const newTab: DrawingTab = {
    label: filename,
    name: drawingIndex,
    file: file,
  }
  activeDrawingTab.value = drawingIndex
  drawingTabs.value.push(newTab)
}
</script>

<template>
  <div class="app-shell">
    <MlRibbon :active-layout="layout" :size="ribbonSize" :disabled="ribbonDisabled" v-model:layout="layout"
      v-model:minimized="minimized" v-model:active-tab="activeTab" :tabs="tabs" :file-menu-items="fileMenuItems"
      :texts="ribbonTexts" :tooltip-show-after="1000" :tooltip-hide-after="0" @item-click="onRibbonItemClick">
      <template #tabs-extra="{ disabled }">
        <div class="ml-demo-language-switch">
          <ElSelect v-model="language" size="small" class="ml-demo-language-switch__select" :disabled="disabled">
            <ElOption v-for="option in languageOptions" :key="option.value" :value="option.value"
              :label="option.label" />
          </ElSelect>
        </div>
      </template>
      <template #backstage="{ close, size }">
        <section class="ml-demo-backstage" :class="`ml-demo-backstage--size-${size}`">
          <aside class="ml-demo-backstage__nav">
            <button type="button" class="ml-demo-backstage__back" @click="close">
              {{ ribbonTexts.backstageBackLabel ?? 'Back' }}
            </button>
            <ul class="ml-demo-backstage__menu">
              <li v-for="item in backstageItems" :key="item.id" class="ml-demo-backstage__menu-item">
                <strong>{{ item.label }}</strong>
                <span>{{ item.description }}</span>
              </li>
            </ul>
          </aside>
          <section class="ml-demo-backstage__content">
            <h2>{{ ribbonTexts.backstageTitle ?? 'Backstage' }}</h2>
            <p>
              {{
                ribbonTexts.backstageDescription ??
                'Manage your document and settings here.'
              }}
            </p>
            <p class="ml-demo-backstage__meta">{{ uiTexts.backstageMeta }}</p>
          </section>
        </section>
      </template>
    </MlRibbon>
    <el-tabs type="card" class="drawings" @tab-click="handleTabClick" editable @edit="handleTabsEdit"
      v-model="activeDrawingTab">
      <template #add-icon>
        <font-awesome-icon :icon="faPlus" />
      </template>
      <el-tab-pane :name=0 :closable=true
        label="工程介绍">肥西核电站平面设计图是该核电站整体规划与布局的重要表现形式，涵盖了核电站内各主要建筑物、设施以及设备的空间位置安排。该设计图主要呈现了核电站的结构布局，包括反应堆厂房、蒸汽发生器、涡轮发电机组、电力变电站、冷却塔等关键组成部分的相对位置。核电站的平面设计图通常依据核安全标准和环境影响评估要求，精确标明了各设施的布置，以确保运行时的安全性、效率性和环境适应性。例如，反应堆厂房通常设有多重安全隔离层，以防止核泄漏，蒸汽发生器与涡轮机组的配置则优化了热能转换过程。此外，冷却系统的设计确保了反应堆在高温下稳定运行，并通过冷却塔实现热量的释放。在设计过程中，还需要考虑到电力输送的线路和区域规划，以确保核电站的输出能够有效连接到国家或地区的电网系统，满足不同时间段的电力需求。</el-tab-pane>

      <el-tab-pane :name=1 :closable=false label="图纸列表">
        <IntroPage @openFile="addDrawingTab" />
      </el-tab-pane>
      <el-tab-pane v-for="tab in drawingTabs" :key="tab.name" :label="tab.label" :name="tab.name" :closable=true>
        <Drawing :file="tab.file" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
:deep(.el-tabs__new-tab) {
  height: 100%;
  padding: 0 6px;
  font-size: large;
}

.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.drawings {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  text-align: left;
  color: white;
  font-size: 20px;
  line-height: 30px;
  /*行距*/
}

.drawings :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.drawings :deep(.el-tabs__header) {
  margin: 0;
}

.drawings :deep(.el-tab-pane) {
  height: 100%;
  overflow: auto;
}

.ml-ribbon {
  flex-shrink: 0;
  height: 131px;
}

.ml-demo-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.ml-demo-status {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
  font-size: 12px;
}

.ml-demo-status__hint {
  color: var(--el-text-color-secondary);
}

.ml-demo-status__value {
  color: var(--el-text-color-primary);
}

.ml-demo-language-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ml-demo-language-switch__select {
  width: 110px;
}

:deep(.ml-ribbon-group[data-group-id='entity-properties'] .ml-ribbon-group__content) {
  width: 100%;
}

:deep(.ml-ribbon-group[data-group-id='entity-properties'] .ml-ribbon-collection--column) {
  width: 100%;
  grid-auto-columns: minmax(0, 1fr);
}

.ml-demo-backstage {
  --ml-demo-backstage-scale: 1;
  display: grid;
  grid-template-columns: calc(260px * var(--ml-demo-backstage-scale)) 1fr;
  height: 100%;
}

.ml-demo-backstage.ml-demo-backstage--size-small {
  --ml-demo-backstage-scale: 0.92;
}

.ml-demo-backstage.ml-demo-backstage--size-large {
  --ml-demo-backstage-scale: 1.08;
}

.ml-demo-backstage__nav {
  border-right: 1px solid var(--el-border-color);
  padding: calc(16px * var(--ml-demo-backstage-scale));
  background: var(--el-fill-color-lighter);
}

.ml-demo-backstage__back {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  background: var(--el-color-primary);
  color: #fff;
  padding: calc(6px * var(--ml-demo-backstage-scale)) calc(12px * var(--ml-demo-backstage-scale));
  cursor: pointer;
}

.ml-demo-backstage__menu {
  list-style: none;
  padding: 0;
  margin: calc(14px * var(--ml-demo-backstage-scale)) 0 0;
  display: grid;
  gap: calc(10px * var(--ml-demo-backstage-scale));
}

.ml-demo-backstage__menu-item {
  display: grid;
  gap: 4px;
  font-size: calc(13px * var(--ml-demo-backstage-scale));
}

.ml-demo-backstage__menu-item span {
  color: var(--el-text-color-secondary);
}

.ml-demo-backstage__content {
  padding: calc(24px * var(--ml-demo-backstage-scale));
}

.ml-demo-backstage__content h2 {
  margin: 0 0 calc(10px * var(--ml-demo-backstage-scale));
  font-size: calc(28px * var(--ml-demo-backstage-scale));
}

.ml-demo-backstage__content p {
  margin: 0 0 calc(10px * var(--ml-demo-backstage-scale));
}

.ml-demo-backstage__meta {
  color: var(--el-text-color-secondary);
  font-size: calc(13px * var(--ml-demo-backstage-scale));
}
</style>
