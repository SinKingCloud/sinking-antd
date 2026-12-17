import React, {forwardRef, useCallback, useImperativeHandle, useState} from "react";
import {Modal, type ModalProps} from "antd";
import {useTheme} from "../theme";
import {getModalWidth} from "./style";

/**
 * ProModal 组件属性
 */
export type ProModalProps = {
    modalProps?: ModalProps; // Ant Design Modal 原生属性（可选）
    title?: any; // 模态框标题
    onOk?: () => void | any; // 确认按钮点击回调函数
    onCancel?: () => void | any; // 取消按钮点击回调函数
    afterClose?: () => void | any; // 模态框关闭后的回调函数
    okText?: string; // 确认按钮文本（默认"确定"）
    okType?: "primary" | "default" | "dashed" | "link" | "text"; // 确认按钮类型（默认 "primary"）
    width?: number | string; // 模态框宽度（默认 520，紧凑模式下自动调整为 87%）
    afterOpenChange?: (open: boolean) => void | any; // 模态框打开/关闭状态变化回调（可选）
    children?: React.ReactNode; // 模态框内容
};

/**
 * ProModal 组件引用接口
 * 用于父组件通过 ref 调用模态框的方法
 */
export interface ProModalRef {
    show: () => void; // 显示模态框
    hide: () => void; // 隐藏模态框
}

const ProModal = forwardRef<ProModalRef, ProModalProps>(({
    modalProps, title, onOk, onCancel, afterClose, okText, okType,
    width, afterOpenChange, children,
}, ref) => {
    const theme = useTheme();
    const [internalOpen, setInternalOpen] = useState(false);
    const controlled = modalProps?.open !== undefined;

    const changeOpen = useCallback((open: boolean) => {
        if (!controlled) setInternalOpen(open);
        afterOpenChange?.(open);
    }, [controlled, afterOpenChange]);

    useImperativeHandle(ref, () => ({
        show: () => changeOpen(true),
        hide: () => changeOpen(false),
    }), [changeOpen]);

    return (
        <Modal
            title={title}
            open={controlled ? modalProps.open : internalOpen}
            onOk={async () => { await onOk?.(); }}
            onCancel={() => {
                if (onCancel) onCancel();
                else if (!controlled) changeOpen(false);
            }}
            afterClose={afterClose}
            okText={okText}
            okType={okType}
            width={getModalWidth(width, theme?.isCompactTheme())}
            mask={{closable: false}}
            {...modalProps}
        >
            {children}
        </Modal>
    );
});

export default ProModal;
