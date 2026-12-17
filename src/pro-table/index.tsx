// noinspection TypeScriptValidateTypes,JSAnnotator

import React, {forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState} from "react";
import {
    App,
    message as antdMessage,
    Button,
    Card,
    Col,
    Form,
    Input,
    Pagination,
    PaginationProps,
    TableProps,
    TableColumnProps,
    FormInstance,
    Row,
    Space,
    Table,
    Affix,
    Select,
    DatePicker,
    TimePicker,
    InputNumber,
    Rate,
    Progress,
    Switch,
    Tag,
    Tooltip, Typography
} from "antd";
import {DownOutlined, RedoOutlined, UpOutlined, QuestionCircleOutlined} from "@ant-design/icons";
import dayjs from 'dayjs';
import useStyles, {inlineStyles} from "./style";

/**
 * ProTable 列配置接口
 * 扩展自 Ant Design 的 TableColumnProps，添加了更多功能
 */
export interface ProColumns<T = any> extends TableColumnProps<T> {
    hideInSearch?: boolean; // 是否在搜索表单中隐藏该列
    hideInTable?: boolean; // 是否在表格中隐藏该列
    valueType?: 'text' | 'time' | 'date' | 'dateTime' | 'dateRange' | 'dateTimeRange' | 'timeRange' | 'rate' | 'digit' | 'progress' | 'percent' | 'switch' | 'select'; // 列的值类型（决定渲染和表单组件）
    copyable?: boolean; // 是否可复制（显示复制图标）
    tip?: string; // 列标题的提示信息
    valueEnum?: Record<string, { text: string; color?: string }>; // 枚举值映射（用于 select 类型）
    transform?: (value: any) => any; // 搜索值转换函数（提交前转换表单值）
    fieldProps?: any; // 表单项的属性（传递给表单组件）
    formItemProps?: any; // Form.Item 的属性
    props?: any; // 传递给渲染组件的额外属性
}

/**
 * ProTable 搜索表单配置接口
 */
export interface ProTableSearch<T = any> {
    layout?: "horizontal" | "vertical"; // 搜索表单布局方式（默认 "horizontal"）
}

/**
 * ProTable 组件属性
 */
export type ProTableProps = {
    title?: any; // 表格标题
    extra?: any; // 表格额外操作区域（显示在标题右侧）
    extraRefreshBtn?: boolean; // 是否显示刷新按钮（默认 true）
    rowKey?: string; // 表格行的唯一标识字段名（默认 "id"）
    columns?: ProColumns[]; // 列配置数组
    tableProps?: TableProps<any> & undefined; // Ant Design Table 原生属性
    search?: ProTableSearch | boolean; // 搜索表单配置（false 表示禁用搜索）
    pageHidden?: boolean; // 是否隐藏分页（默认 false）
    pageInTable?: boolean; // 是否在表格内显示分页（默认 false，在表格外显示）
    paginationProps?: PaginationProps; // Ant Design Pagination 原生属性
    defaultPage?: number; // 默认页码（默认 1）
    defaultPageSize?: number; // 默认每页条数（默认 10）
    request?: (params: any, sort: any) => Promise<any>; // 数据请求函数（必须返回 Promise）
    virtual?: boolean; // 是否启用虚拟滚动（大数据量时推荐开启）
    // 多选配置
    rowSelection?: {
        selectedRowKeys?: React.Key[]; // 选中的行 key 数组
        onChange?: (selectedRowKeys: React.Key[], selectedRows: any[]) => void; // 选择变化时的回调
        onSelect?: (record: any, selected: boolean, selectedRows: any[]) => void; // 选择单行时的回调
        onSelectAll?: (selected: boolean, selectedRows: any[], changeRows: any[]) => void; // 全选时的回调
        onSelectInvert?: (selectedRowKeys: React.Key[]) => void; // 反选时的回调
        align?: string; // 选择列对齐方式
        columnWidth?: number; // 选择列宽度
        fixed?: boolean; // 是否固定选择列在左侧
        leftExtra?: any; // 选择操作栏左侧额外内容
        rightExtra?: any; // 选择操作栏右侧额外内容
        hideExtra?: boolean; // 是否隐藏选择操作栏
    } | false | true; // 多选配置（true 表示启用默认配置，false 表示禁用）
    // 固钉配置
    selectionAffix?: boolean; // 是否固定多选操作栏（滚动时悬浮）
    paginationAffix?: boolean; // 是否固定底部分页栏（滚动时悬浮）
};

/**
 * ProTable 组件引用接口
 * 用于父组件通过 ref 调用表格的方法
 */
export interface ProTableRef {
    searchForm: FormInstance | any; // 搜索表单实例（可用于获取/设置表单值）
    refreshTableData: () => void | any; // 刷新表格数据（保持当前页码和搜索条件）
    resetTableData: () => void | any; // 重置表格数据（重置到第一页和默认搜索条件）
    getTableData: () => any; // 获取当前表格数据
    getSelectedRowKeys: () => React.Key[]; // 获取选中的行 keys
    getSelectedRows: () => any[]; // 获取选中的行数据
    setSelectedRowKeys: (keys: React.Key[]) => void; // 设置选中的行 keys
    clearSelectedRows: () => void; // 清空所有选中行
    invertSelectedRow: () => void; // 反选选中行
    allSelectedRow: () => void; // 全选所有行
}

const useContainerResponsive = (containerRef: React.RefObject<HTMLDivElement | null>) => {
    const [columnsPerRow, setColumnsPerRow] = useState<number | null>(null);
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const getCount = (width: number) => width < 576 ? 1 : width < 768 ? 2 : width < 992 ? 3 : 4;
        let currentCount = getCount(container.clientWidth);
        let timeout: ReturnType<typeof setTimeout> | undefined;
        setColumnsPerRow(currentCount);

        const handleResize = () => {
            const nextCount = getCount(container.clientWidth);
            clearTimeout(timeout);
            // 同一断点内的尺寸变化无需进入 React 更新队列。
            if (nextCount === currentCount) return;
            timeout = setTimeout(() => {
                currentCount = nextCount;
                setColumnsPerRow(nextCount);
            }, 10);
        };
        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);

        return () => {
            clearTimeout(timeout);
            resizeObserver.disconnect();
        };
    }, [containerRef]);

    return columnsPerRow;
};

// 避免工具栏、外部分页或容器断点变化触发所有列重新渲染。
const MemoTable = React.memo<TableProps<any>>(Table);

// 选行等操作也会触发表格 render，值和列配置相同时复用内置格式化结果。
const FormattedCell = React.memo(({text, column}: {text: any; column: ProColumns}) => {
    const {valueType, valueEnum, copyable, props} = column;
    if (valueEnum && text !== undefined && text !== null) {
        const enumItem = valueEnum[text];
        if (enumItem) {
            const {text: label, color} = enumItem;
            if (color) return <Tag color={color} variant="filled" {...props}>{label}</Tag>;
            return label;
        }
    }
    let content: React.ReactNode;
    switch (valueType) {
        case 'date':
            content = text ? dayjs(text).format('YYYY-MM-DD') : '-';
            break;
        case 'dateTime':
            content = text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-';
            break;
        case 'time':
            content = text ? dayjs(text).format('HH:mm:ss') : '-';
            break;
        case 'percent':
        case 'progress':
            content = <Progress percent={Number(text) || 0} size="small" {...props} />;
            break;
        case 'rate':
            content = <Rate disabled value={Number(text) || 0} {...props} />;
            break;
        case 'switch':
            content = <Switch checked={!!text} disabled {...props} />;
            break;
        case 'digit':
            content = typeof text === 'number' ? text.toLocaleString() : text;
            break;
        default:
            content = text || '-';
    }
    if (copyable && text) {
        return <Typography.Text copyable>
            {content}
        </Typography.Text>;
    }
    return content;
});

const renderSearchField = ({valueType, valueEnum, dataIndex, title, props}: ProColumns) => {
    const label = title || dataIndex;
    const placeholder = `请输入${label}`;
    const style = inlineStyles.field;
    if (valueEnum) {
        return <Select placeholder={`请选择${label}`} allowClear {...props}>
            {Object.entries(valueEnum).map(([key, value]) =>
                <Select.Option key={key} value={key}>{value.text}</Select.Option>
            )}
        </Select>;
    }
    switch (valueType) {
        case "date":
        case "dateTime":
            return <DatePicker showTime={valueType === "dateTime"} style={style} placeholder={placeholder} {...props}/>;
        case "dateRange":
        case "dateTimeRange":
            return <DatePicker.RangePicker showTime={valueType === "dateTimeRange"} style={style} {...props}/>;
        case "time":
            return <TimePicker style={style} placeholder={placeholder} {...props}/>;
        case "timeRange":
            return <TimePicker.RangePicker style={style} {...props}/>;
        case "digit":
            return <InputNumber style={style} placeholder={placeholder} {...props}/>;
        case "rate":
            return <Rate allowHalf {...props}/>;
        case "switch":
            return <Switch {...props}/>;
        case "percent":
            return <InputNumber style={style} placeholder={placeholder} formatter={value => `${value}%`}
                                parser={value => value!.replace('%', '')} {...props}/>;
        case "progress":
            return <InputNumber style={style} placeholder={placeholder} min={0} max={100} {...props}/>;
        case "select":
            return <Select placeholder={`请选择${label}`} allowClear {...props}/>;
        default:
            return <Input placeholder={placeholder} {...props}/>;
    }
};

const SearchForm = React.memo(({columns, count, loading, styles, layout, ...formProps}: {
    columns: ProColumns[];
    count: number;
    loading: boolean;
    styles: ReturnType<typeof useStyles>["styles"];
    layout: ProTableSearch["layout"];
    form: FormInstance;
    onFinish: (values: any) => void;
    onReset: () => void;
}) => {
    const [collapsed, setCollapsed] = useState(true);
    // 仅重新排列字段，保留折叠项的表单值和校验状态。
    const fields = useMemo(() => {
        const items: React.ReactElement[] = [];
        columns.forEach((column, index) => {
            if (column.hideInSearch === true) return;
            items.push(
                <Form.Item key={`${index}:${String(column.dataIndex)}`} className={styles.formItem}
                           label={column.title || column.dataIndex} labelAlign="right" colon
                           tooltip={column.tip || undefined} name={column.dataIndex} {...column.formItemProps}>
                    {renderSearchField(column)}
                </Form.Item>
            );
        });
        return items;
    }, [columns, styles.formItem]);
    const span = 24 / count;
    const limit = Math.max(count - 1, 1);
    const visible = collapsed ? Math.min(fields.length, limit) : fields.length;
    const offset = (count - 1 - visible % count) * span;
    const labelClass = layout === "horizontal" ? styles.formItemLabel : "";

    return <Form layout={layout} {...formProps}>
        <Row gutter={[20, 20]}>
            {fields.map((item, index) =>
                <Col key={item.key} span={span} style={index < visible ? inlineStyles.visible : inlineStyles.hidden} className={labelClass}>
                    {item}
                </Col>
            )}
            <Col span={span} offset={offset} className={styles.formButton}>
                <Form.Item className={styles.formItem}>
                    <Space align="center" size={16} className={styles.formItemBtn}>
                        <div>
                            <Button htmlType="reset">重置</Button>
                            <Button type="primary" htmlType="submit" loading={loading}>查询</Button>
                        </div>
                        {fields.length > limit && <a onClick={() => setCollapsed(!collapsed)}>
                            {collapsed ? <>展开 <DownOutlined/></> : <>收起 <UpOutlined/></>}
                        </a>}
                    </Space>
                </Form.Item>
            </Col>
        </Row>
    </Form>;
});

const AffixCard = ({affix, filterClassName, offsetTop, offsetBottom, className, ...cardProps}: React.ComponentProps<typeof Card> & {
    affix: boolean;
    filterClassName: string;
    offsetTop?: number;
    offsetBottom?: number;
}) => {
    const [affixed, setAffixed] = useState(false);
    const onAffixChange = useCallback((value?: boolean) => setAffixed(value || false), []);
    const content = <Card {...cardProps} className={className + (affixed ? " " + filterClassName : "")}/>;
    return affix ? <Affix offsetTop={offsetTop} offsetBottom={offsetBottom} onChange={onAffixChange}>{content}</Affix> : content;
};

const tableDefaults = {
    columns: [] as ProColumns[],
    scroll: {x: true},
    virtualScroll: {x: true, y: 500},
} as const;

const ProTableContent = ({ownerProps: props, tableRef: ref, styles}: {
    ownerProps: ProTableProps;
    tableRef: React.ForwardedRef<ProTableRef>;
    styles: ReturnType<typeof useStyles>["styles"];
}) => {
    const {
        title, extra, extraRefreshBtn, rowKey = "id", columns = tableDefaults.columns, tableProps = {},
        pageHidden = false, pageInTable = false, paginationProps, defaultPage = 1, defaultPageSize = 10,
        search = true, request, rowSelection = false, selectionAffix = false, paginationAffix = false, virtual = false,
    } = props;
    const layout = typeof search === "object" ? search?.layout : undefined;
    const selection = typeof rowSelection === "object" ? rowSelection : undefined;
    const containerRef = useRef<HTMLDivElement>(null);
    const columnsPerRow = useContainerResponsive(containerRef);

    const [form] = Form.useForm();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(Boolean(request));
    const [params, setParams] = useState({});
    const [sort, setSort] = useState({});
    const [page, setPage] = useState(defaultPage);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [total, setTotal] = useState(0);

    const onFinish = useCallback((values: any) => {
        const params = {...values};
        for (const key of Object.keys(params)) {
            if (!params[key]) delete params[key];
        }
        for (const {dataIndex, transform, valueType} of columns) {
            const key = dataIndex as string;
            const value = values[key];
            if (value === undefined || value === null || value === "") continue;

            if (transform) {
                const result = transform(value);
                if (result && typeof result === "object") {
                    Object.assign(params, result);
                    delete params[key];
                } else {
                    params[key] = result;
                }
                continue;
            }
            switch (valueType) {
                case "dateRange":
                case "dateTimeRange":
                case "timeRange":
                    if (Array.isArray(value) && value.length === 2) {
                        const [start, end] = value;
                        const format = "YYYY-MM-DD HH:mm:ss";
                        params[`${key}_start`] = start?.format ? start.format(format) : start;
                        params[`${key}_end`] = end?.format ? end.format(format) : end;
                    }
                    break;
                case "date":
                    params[key] = value?.format ? value.format("YYYY-MM-DD 00:00:00") : value;
                    break;
                case "dateTime":
                    params[key] = value?.format ? value.format("YYYY-MM-DD HH:mm:ss") : value;
                    break;
                case "time":
                    params[key] = value?.format ? `${dayjs().format("YYYY-MM-DD")} ${value.format("HH:mm:ss")}` : value;
                    break;
                default:
                    params[key] = value;
            }
        }
        setPage(1);
        setParams(params);
    }, [columns]);

    const onReset = useCallback(() => {
        if ((params && Object.keys(params).length > 0) || page > 1) {
            form?.resetFields();
            setPage(1);
            setParams({});
        }
    }, [params, page, form]);

    const tableColumns = useMemo(() => {
        const visible: ProColumns[] = [];
        for (const column of columns) {
            if (column.hideInTable === true) continue;
            const {tip, title, valueType, copyable, valueEnum} = column;
            const item = {...column};
            if (!item.render) {
                const formatted = copyable || valueEnum || (valueType && valueType !== "text");
                item.render = formatted ? text => <FormattedCell text={text} column={column}/> : text => text || '-';
            }
            if (tip && typeof title === "string") {
                item.title = () => <Space size="small">
                    {title}
                    <Tooltip title={tip}><QuestionCircleOutlined/></Tooltip>
                </Space>;
            }
            visible.push(item);
        }
        return visible;
    }, [columns]);

    // 使用最新请求函数，避免父组件更新回调引用时重复拉取数据。
    const app = App.useApp();
    const message = typeof app.message?.error === "function" ? app.message : antdMessage;
    const requestVersion = useRef(0);
    const latest = useRef({request, message});
    latest.current = {request, message};
    const hasRequest = Boolean(request);

    const requestData = useCallback(() => {
        const version = ++requestVersion.current;
        const currentRequest = latest.current.request;
        if (!currentRequest) {
            setLoading(false);
            return;
        }
        setLoading(true);
        void (async () => {
            try {
                const res = await currentRequest({...params, current: page, pageSize}, {...sort});
                if (version !== requestVersion.current || !res?.success) return;
                setData(res.data || []);
                setTotal(res.total || 0);
            } catch (reason) {
                if (version !== requestVersion.current) return;
                latest.current.message.error(reason instanceof Error ? reason.message : "获取列表失败");
            } finally {
                if (version === requestVersion.current) setLoading(false);
            }
        })();
    }, [params, page, pageSize, sort]);

    useEffect(() => {
        requestData();
        return () => { requestVersion.current += 1; };
    }, [requestData, hasRequest]);

    const tableExtra = useMemo(() => {
        if (!extraRefreshBtn && !extra) return false;
        return <Space>
            {extra}
            {extraRefreshBtn && <Button color="default" variant="link" style={inlineStyles.refresh}
                                        icon={<RedoOutlined rotate={260}/>} onClick={requestData}/>}
        </Space>;
    }, [extraRefreshBtn, extra, requestData]);

    const [{selectedRowKeys, selectedRows}, setSelection] = useState<{
        selectedRowKeys: React.Key[];
        selectedRows: any[];
    }>({selectedRowKeys: [], selectedRows: []});

    const handleSelectChange = useCallback((keys: React.Key[], rows: any[]) => {
        setSelection(prev => {
            if (prev.selectedRowKeys.length === keys.length && prev.selectedRows.length === rows.length &&
                keys.every((key, index) => key === prev.selectedRowKeys[index]) &&
                rows.every((row, index) => row === prev.selectedRows[index])) return prev;
            return {selectedRowKeys: keys, selectedRows: rows};
        });
        selection?.onChange?.(keys, rows);
    }, [selection]);

    const clearSelectedRow = useCallback(() => {
        handleSelectChange([], []);
    }, [handleSelectChange]);

    const invertSelectedRow = useCallback(() => {
        const selected = new Set(selectedRowKeys);
        const keys: React.Key[] = [];
        const rows: any[] = [];
        for (const row of data) {
            const key = row[rowKey];
            if (selected.has(key)) continue;
            keys.push(key);
            rows.push(row);
        }
        handleSelectChange(keys, rows);
    }, [data, rowKey, selectedRowKeys, handleSelectChange]);

    const allSelectedRow = useCallback(() => {
        handleSelectChange(data.map(item => item[rowKey]), data);
    }, [data, rowKey, handleSelectChange]);

    const tableSelection = useMemo<TableProps<any>["rowSelection"]>(() => {
        if (rowSelection === false) return undefined;
        return {
            columnWidth: 50,
            fixed: false,
            selections: [
                {key: 'all', text: '全部选中', onSelect: allSelectedRow},
                {key: 'invert', text: '反向选中', onSelect: invertSelectedRow},
                {key: 'clear', text: '清空选中', onSelect: clearSelectedRow}
            ],
            ...selection,
            align: (selection?.align ?? "center") as NonNullable<TableProps<any>["rowSelection"]>["align"],
            selectedRowKeys: selection?.selectedRowKeys || selectedRowKeys,
            onChange: handleSelectChange,
            onSelect: (record, selected, rows) => selection?.onSelect?.(record, selected, rows),
            onSelectAll: (selected, rows, changed) => selection?.onSelectAll?.(selected, rows, changed),
            onSelectInvert: keys => selection?.onSelectInvert?.(keys),
        };
    }, [rowSelection, selection, selectedRowKeys, handleSelectChange, allSelectedRow, invertSelectedRow, clearSelectedRow]);

    const setSelectedRowKey = useCallback((keys: React.Key[]) => {
        const selected = new Set(keys);
        handleSelectChange(keys, data.filter(item => selected.has(item[rowKey])));
    }, [data, rowKey, handleSelectChange]);

    useImperativeHandle(ref, () => ({
        searchForm: form,
        refreshTableData: requestData,
        resetTableData: onReset,
        getTableData: () => ({data, page, pageSize, sort, total}),
        getSelectedRowKeys: () => selectedRowKeys,
        getSelectedRows: () => selectedRows,
        setSelectedRowKeys: setSelectedRowKey,
        clearSelectedRows: clearSelectedRow,
        invertSelectedRow: invertSelectedRow,
        allSelectedRow: allSelectedRow
    }), [form, requestData, onReset, data, page, pageSize, sort, total, selectedRowKeys, selectedRows,
        setSelectedRowKey, clearSelectedRow, invertSelectedRow, allSelectedRow]);

    const selectionBar = useMemo(() => {
        if (!selectedRowKeys.length || selection?.hideExtra === true) return null;
        const left = typeof selection?.leftExtra === "function" ? selection.leftExtra(selectedRowKeys, selectedRows) :
            selection?.leftExtra || <>已选择 {selectedRowKeys.length} 项 <a onClick={clearSelectedRow}>取消选择</a></>;
        const right = typeof selection?.rightExtra === "function" ? selection.rightExtra(selectedRowKeys, selectedRows) :
            selection?.rightExtra;

        return <Col span={24}>
            <AffixCard affix={selectionAffix} offsetTop={5} filterClassName={styles.filter}
                       className={styles.toolCard} variant="borderless">
                <Row justify="space-between" align="middle">
                    <Col>{left}</Col>
                    <Col><Space>{right}</Space></Col>
                </Row>
            </AffixCard>
        </Col>;
    }, [selectedRowKeys, selectedRows, selection, selectionAffix, styles.filter, styles.toolCard, clearSelectedRow]);

    const onPageChange = useCallback((page: number, pageSize: number) => {
        setPage(page);
        setPageSize(pageSize);
    }, []);
    const smallPagination = columnsPerRow !== null && columnsPerRow < 3;
    const showPaginationTotal = useCallback((total: number, range: [number, number]) => smallPagination ? false : `第 ${range[0]}-${range[1]} 条 / 共 ${total} 条`, [smallPagination]);
    const onTableChange = useCallback((_: any, filters: any, sorter: any) => {
        if (Object.keys(filters).length > 0) {
            setParams(prev => ({...prev, ...filters}));
        }
        if (Object.keys(sorter).length > 0 && sorter?.field) {
            setSort({[sorter.field]: sorter.order});
        }
    }, []);

    const pagination = useMemo<PaginationProps | false>(() => {
        if (pageHidden || (!pageInTable && total <= 0)) return false;
        const responsive = {showTotal: showPaginationTotal, showQuickJumper: !smallPagination};
        return {
            pageSizeOptions: [10, 20, 50, 100],
            ...responsive,
            ...paginationProps,
            ...(pageInTable && responsive),
            showSizeChanger: {showSearch: false, variant: "filled", size: "small"},
            showLessItems: true,
            size: "small",
            current: page,
            pageSize,
            total,
            onChange: onPageChange,
        };
    }, [pageHidden, pageInTable, total, page, pageSize, paginationProps, smallPagination, showPaginationTotal, onPageChange]);

    const paginationBar = useMemo(() => {
        if (pageInTable || !pagination) return null;
        return <Col span={24}>
            <AffixCard
                affix={paginationAffix}
                offsetBottom={5}
                filterClassName={styles.filter}
                className={styles.pageCard}
                variant="borderless">
                <Pagination align="center" {...pagination}/>
            </AffixCard>
        </Col>;
    }, [pageInTable, pagination, paginationAffix, styles.filter, styles.pageCard]);

    return (
        <Row gutter={[15, 15]} ref={containerRef}>
            <Col span={!search ? 0 : 24}>
                <Card variant={"borderless"}>
                    <SearchForm columns={columns} count={columnsPerRow ?? 1} loading={loading} styles={styles}
                                layout={layout || "vertical"} form={form} onReset={onReset} onFinish={onFinish}/>
                </Card>
            </Col>

            {selectionBar}
            <Col span={24}>
                <Card title={title} extra={tableExtra} className={styles.tableCard} variant="borderless">
                    <MemoTable
                        rowKey={rowKey}
                        className={styles.table}
                        style={inlineStyles.table}
                        scroll={virtual ? tableDefaults.virtualScroll : tableDefaults.scroll}
                        virtual={virtual}
                        {...tableProps}
                        rowSelection={tableSelection}
                        pagination={pageInTable && pagination}
                        size={"small"}
                        columns={tableColumns}
                        dataSource={data}
                        loading={loading}
                        onChange={onTableChange}/>
                </Card>
            </Col>
            {paginationBar}
        </Row>
    );
};

// 请求、分页和选中状态在内容层更新，不重复计算整套样式。
const ProTableComponent = forwardRef<ProTableRef, ProTableProps>((props, ref) => {
    const {styles} = useStyles();
    return <ProTableContent ownerProps={props} tableRef={ref} styles={styles}/>;
});

export default ProTableComponent;
