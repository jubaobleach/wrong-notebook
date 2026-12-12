/**
 * 年级/学期选项 —— 录入错题与用户默认年级共用的唯一数据源。
 *
 * 命名与系统知识点标签的顶层节点对齐（例如数学侧的「七年级上」「高一上」），
 * 这样 `findParentTagIdForGrade()` 才能把新建的自定义标签挂到正确的年级下：
 *   1. 先按「年级+学期」（七年级上）匹配；
 *   2. 匹配不到再回退到「年级」（七年级 / 五年级）。
 * 小学在标签库里只有「一年级」这类无学期节点，因此「五年级上」会走第 2 步回退。
 */

export type GradeStage = 'primary' | 'junior_high' | 'senior_high';

export interface GradeSemesterOption {
    /** 存入 ErrorItem.gradeSemester / User.defaultGradeSemester 的值 */
    value: string;
    /** 所属学段，仅用于下拉分组与文案 */
    stage: GradeStage;
}

const PRIMARY_GRADES = ['一', '二', '三', '四', '五', '六'];
const SEMESTERS = ['上', '下'];

/** 高中三年级在标签库里只有一个无学期节点，但保留上下学期便于用户精确描述 */
const JUNIOR_HIGH_GRADES: Array<{ base: string; aliases: string[] }> = [
    { base: '七年级', aliases: ['初一'] },
    { base: '八年级', aliases: ['初二'] },
    { base: '九年级', aliases: ['初三'] },
];

const SENIOR_HIGH_GRADES: Array<{ base: string; aliases: string[] }> = [
    { base: '高一', aliases: [] },
    { base: '高二', aliases: [] },
    { base: '高三', aliases: [] },
];

function buildOptions(
    grades: Array<{ base: string; aliases: string[] }>,
    stage: GradeStage,
): GradeSemesterOption[] {
    return grades.flatMap(({ base }) =>
        SEMESTERS.map((semester) => ({ value: `${base}${semester}`, stage })),
    );
}

export const GRADE_SEMESTER_OPTIONS: GradeSemesterOption[] = [
    ...PRIMARY_GRADES.flatMap((grade) =>
        SEMESTERS.map((semester) => ({
            value: `${grade}年级${semester}`,
            stage: 'primary' as const,
        })),
    ),
    ...buildOptions(JUNIOR_HIGH_GRADES, 'junior_high'),
    ...buildOptions(SENIOR_HIGH_GRADES, 'senior_high'),
];

export const GRADE_STAGE_ORDER: GradeStage[] = ['primary', 'junior_high', 'senior_high'];

/** 按学段分组，供下拉框渲染 optgroup */
export function getGradeSemesterGroups(): Array<{
    stage: GradeStage;
    options: GradeSemesterOption[];
}> {
    return GRADE_STAGE_ORDER.map((stage) => ({
        stage,
        options: GRADE_SEMESTER_OPTIONS.filter((option) => option.stage === stage),
    }));
}

const KNOWN_VALUES = new Set(GRADE_SEMESTER_OPTIONS.map((option) => option.value));

/** 是否为下拉框中的标准选项 */
export function isKnownGradeSemester(value: string | null | undefined): boolean {
    return typeof value === 'string' && KNOWN_VALUES.has(value.trim());
}

/**
 * 归一化：去掉首尾空白并返回标准选项值；无法识别时返回原值（历史数据可能形如「初一，上期」）。
 * 返回 null 表示没有有效值。
 */
export function normalizeGradeSemester(value: string | null | undefined): string | null {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed || null;
}

/**
 * 下拉框需要展示的选项：标准选项 + 当前值（若不在标准列表中，例如历史数据）。
 * 保证编辑旧记录时不会因为值不匹配而显示为空。
 */
export function withCurrentGradeOption(current: string | null | undefined): GradeSemesterOption[] {
    const normalized = normalizeGradeSemester(current);
    if (!normalized || KNOWN_VALUES.has(normalized)) {
        return GRADE_SEMESTER_OPTIONS;
    }
    return [...GRADE_SEMESTER_OPTIONS, { value: normalized, stage: 'primary' }];
}
