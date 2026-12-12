import { describe, it, expect } from 'vitest';
import {
    GRADE_SEMESTER_OPTIONS,
    getGradeSemesterGroups,
    isKnownGradeSemester,
    normalizeGradeSemester,
    withCurrentGradeOption,
} from '@/lib/grade-options';

describe('grade-options', () => {
    it('包含小学、初中、高中三个学段的上下学期选项', () => {
        expect(isKnownGradeSemester('五年级上')).toBe(true);
        expect(isKnownGradeSemester('七年级下')).toBe(true);
        expect(isKnownGradeSemester('高三上')).toBe(true);
        // 3 个学段：小学 6×2、初中 3×2、高中 3×2
        expect(GRADE_SEMESTER_OPTIONS).toHaveLength(24);
    });

    it('小学选项使用「年级」字样，与标签库顶层节点一致', () => {
        expect(GRADE_SEMESTER_OPTIONS.some((o) => o.value === '一年级上')).toBe(true);
        expect(GRADE_SEMESTER_OPTIONS.some((o) => o.value === '六年级下')).toBe(true);
    });

    it('按学段分组，且顺序为小学→初中→高中', () => {
        const groups = getGradeSemesterGroups();
        expect(groups.map((g) => g.stage)).toEqual(['primary', 'junior_high', 'senior_high']);
        expect(groups[0].options.every((o) => o.stage === 'primary')).toBe(true);
    });

    it('normalizeGradeSemester 去除首尾空白并保留历史非标准值', () => {
        expect(normalizeGradeSemester('  五年级上 ')).toBe('五年级上');
        expect(normalizeGradeSemester('初一，上期')).toBe('初一，上期');
        expect(normalizeGradeSemester('   ')).toBeNull();
        expect(normalizeGradeSemester(null)).toBeNull();
        expect(normalizeGradeSemester(undefined)).toBeNull();
    });

    it('withCurrentGradeOption 为历史值追加选项，标准值不重复追加', () => {
        expect(withCurrentGradeOption('五年级上')).toHaveLength(GRADE_SEMESTER_OPTIONS.length);
        const legacy = withCurrentGradeOption('初一，上期');
        expect(legacy).toHaveLength(GRADE_SEMESTER_OPTIONS.length + 1);
        expect(legacy.at(-1)?.value).toBe('初一，上期');
    });
});
