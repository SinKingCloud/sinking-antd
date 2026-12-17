import React, {forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState} from "react";
import {App, Modal, Spin} from "antd";
import type {ModalProps} from "antd";
import useStyles, {getContentStyle} from "./style";
import PageTable from "../page-table";
import type {PageTableProps, PageTableRef} from "../page-table";

/**
 * ModalTable 组件属性，工具栏、筛选和请求参数复用 PageTable API。
 */
export interface ModalTableProps<RecordType extends object = any> extends Omit<PageTableProps<RecordType>, "title" | "paginationAffix"> {
    title?: React.ReactNode;
    width?: ModalProps["width"];
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onCancel?: ModalProps["onCancel"];
    modalProps?: Omit<ModalProps, "open" | "children">;
    /** modal：整个弹窗随页面滚动；body：只滚动表格区域。 */
    scrollMode?: "modal" | "body";
    /** 可选最低高度，不设置时由内容撑起。 */
    minHeight?: React.CSSProperties["minHeight"];
    /** body 模式的可选容器高度，不设置时不限制高度。 */
    bodyHeight?: React.CSSProperties["height"];
}

/**
 * ModalTable 组件引用接口，扩展 PageTable 的表格操作方法。
 */
export interface ModalTableRef<RecordType extends object = any> extends PageTableRef<RecordType> {
    open: () => void;
    show: () => void;
    close: () => void;
    hide: () => void;
}

const ModalTableContent = <RecordType extends object = any>({tableRef, ...props}: PageTableProps<RecordType> & {
    tableRef: React.RefObject<PageTableRef<RecordType> | null>;
}) => {
    const {message} = App.useApp();
    // request 由 PageTable 处理，这里只负责弹窗打开时的受控数据加载。
    const autoReload = Boolean(!props.request && props.onReload && !props.manualRequest && props.requestEnabled !== false);
    const [loadState, setLoadState] = useState<"pending" | "settled" | "ready">("pending");
    const loading = typeof props.loading === "boolean" ? props.loading : Boolean(props.loading?.spinning);
    const latest = useRef({loading, message, props});
    latest.current = {loading, message, props};
    const waiting = autoReload && loadState !== "ready";

    useEffect(() => {
        if (loadState === "settled" && !loading) setLoadState("ready");
    }, [loadState, loading]);

    useEffect(() => {
        if (!autoReload) return;
        let active = true;
        void (async () => {
            try {
                await latest.current.props.onReload?.();
            } catch (reason) {
                if (!active) return;
                const error = reason instanceof Error ? reason : new Error("获取列表失败");
                if (latest.current.props.onRequestError) latest.current.props.onRequestError(error);
                else latest.current.message.error(error.message);
            } finally {
                if (active) {
                    const state = latest.current.loading ? "settled" : "ready";
                    setLoadState((current) => current === "ready" ? current : state);
                }
            }
        })();
        return () => { active = false; };
    }, [autoReload]);

    return (
        <PageTable<RecordType>
            {...props}
            paginationAffix={false}
            ref={tableRef}
            loading={waiting ? true : props.loading}
        />
    );
};

const ModalTableState = <RecordType extends object = any>({
    styles,
    modalRef: ref,
    title,
    width,
    open: controlledOpen,
    onOpenChange,
    onCancel,
    modalProps = {},
    scrollMode = "modal",
    minHeight,
    bodyHeight,
    rootClassName = "",
    rootStyle,
    ...tableProps
}: ModalTableProps<RecordType> & {
    styles: ReturnType<typeof useStyles>["styles"];
    modalRef: React.ForwardedRef<ModalTableRef<RecordType>>;
}) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const [animationFinished, setAnimationFinished] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const tableRef = useRef<PageTableRef<RecordType>>(null);
    const afterOpenChange = useRef(modalProps.afterOpenChange);
    afterOpenChange.current = modalProps.afterOpenChange;

    useEffect(() => {
        if (!open) setAnimationFinished(false);
        else if (animationFinished) afterOpenChange.current?.(true);
    }, [open, animationFinished]);

    const changeOpen = useCallback((next: boolean) => {
        setInternalOpen(next);
        onOpenChange?.(next);
    }, [onOpenChange]);

    useImperativeHandle(ref, () => ({
        open: () => changeOpen(true),
        show: () => changeOpen(true),
        close: () => changeOpen(false),
        hide: () => changeOpen(false),
        reload: () => tableRef.current?.reload(),
        refreshTableData: () => tableRef.current?.reload(),
        resetTableData: () => tableRef.current?.resetTableData(),
        getTableData: () => tableRef.current?.getTableData() || [],
        getSelectedRowKeys: () => tableRef.current?.getSelectedRowKeys() || [],
        getSelectedRows: () => tableRef.current?.getSelectedRows() || [],
        setSelectedRowKeys: (keys) => tableRef.current?.setSelectedRowKeys(keys),
        clearSelectedRows: () => tableRef.current?.clearSelectedRows(),
        allSelectedRow: () => tableRef.current?.allSelectedRow(),
        invertSelectedRow: () => tableRef.current?.invertSelectedRow(),
        scrollToTop: () => tableRef.current?.scrollToTop(),
    }), [changeOpen]);

    const contentClassName = `modal-table-scroll-${scrollMode} ${rootClassName}`;
    const contentStyle = useMemo(() => getContentStyle(minHeight, scrollMode === "body" ? bodyHeight : undefined, rootStyle),
        [minHeight, scrollMode, bodyHeight, rootStyle]);

    return (
        <Modal
            {...modalProps}
            open={open}
            destroyOnHidden={modalProps.destroyOnHidden ?? true}
            title={title}
            width={width ?? modalProps.width}
            footer={modalProps.footer ?? null}
            mask={modalProps.mask ?? {closable: true}}
            focusable={modalProps.focusable ?? {focusTriggerAfterClose: false}}
            rootClassName={`${styles.modal} ${modalProps.rootClassName || ""}`}
            onCancel={(event) => {
                changeOpen(false);
                onCancel?.(event);
                modalProps.onCancel?.(event);
            }}
            afterOpenChange={(visible) => {
                setAnimationFinished(visible && open);
                if (!visible) afterOpenChange.current?.(false);
            }}
        >
            {open && animationFinished ? (
                <ModalTableContent<RecordType> {...tableProps} tableRef={tableRef}
                                               rootClassName={contentClassName} rootStyle={contentStyle}/>
            ) : (
                <div className={`ui-table-root modal-table-loading ${contentClassName}`} style={contentStyle} role="status">
                    <Spin/>
                </div>
            )}
        </Modal>
    );
};

// 开关及动画状态不会重新生成弹窗样式。
const ModalTable = <RecordType extends object = any>(props: ModalTableProps<RecordType>, ref: React.ForwardedRef<ModalTableRef<RecordType>>) => {
    const {styles} = useStyles();
    return <ModalTableState {...props} modalRef={ref} styles={styles}/>;
};

export default React.memo(forwardRef(ModalTable)) as <RecordType extends object = any>(props: ModalTableProps<RecordType> & React.RefAttributes<ModalTableRef<RecordType>>) => React.ReactElement;
