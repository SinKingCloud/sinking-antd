import {createStyles} from "antd-style";
import type {CSSProperties} from "react";

const useStyles = createStyles(({css, token}) => ({
    modal: css`
        .ant-modal { outline: none; }
        .ant-modal-body { padding: 0; }
        .ui-table-root {
            min-width: 0;
            max-width: none;
            display: flex;
            flex-direction: column;
        }
        .ui-table-workspace {
            min-width: 0;
            display: flex;
            flex: 1 0 auto;
            flex-direction: column;
            overflow: visible;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
        }
        .ui-table-workspace > * { flex: none; }
        .ui-table-workspace > .ui-table-data {
            min-width: 0;
            padding: 0;
            display: flex;
            flex: 1 0 auto;
            flex-direction: column;
        }
        .ui-table-data > [role="status"] { flex: 1; }
        .ui-table-data > .ant-table-wrapper { flex: none; }
        /* 固定列定位变化不参与排序表头的过渡动画。 */
        .ui-table-data .ant-table-cell:is(.ant-table-cell-fix, .ant-table-cell-fix-left, .ant-table-cell-fix-right) {
            transition-property: background-color, color, border-color, box-shadow;
        }
        .modal-table-loading { align-items: center; justify-content: center; }
        .ui-table-content-bar { padding-inline: 0; }
        .ui-table-toolbar {
            min-height: 0;
            padding: 4px 0 12px;
            background: transparent;
        }
        .ui-table-toolbar > .ui-table-search { width: 240px; flex: 0 1 240px; }
        .ui-table-pagination { flex: none; }
        .ui-table-pagination > .ant-card { border: 0; background: ${token.colorFillQuaternary}; box-shadow: none; }
        .ui-table-pagination .ant-pagination { flex-wrap: wrap; gap: 6px 0; }

        .modal-table-scroll-body .ui-table-workspace { min-height: 0; flex: 1 1 auto; }
        .modal-table-scroll-body .ui-table-workspace > .ui-table-data {
            min-height: 0;
            flex: 1 1 auto;
            overflow: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
        }
        @container data-table-workspace (max-width: 680px) {
            .ui-table-toolbar > .ui-table-search { width: 100%; flex-basis: 100%; }
        }
    `,
}));

export const getContentStyle = (
    minHeight: CSSProperties["minHeight"],
    height: CSSProperties["height"],
    rootStyle?: CSSProperties,
): CSSProperties => ({minHeight, height, ...rootStyle});

export default useStyles;
