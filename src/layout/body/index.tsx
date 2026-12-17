import React from "react";
import {App, Layout, Space, Spin} from "antd";
import Animation, {Animate} from "../../animation";
import {StyleProvider} from "../../theme";
import useStyles from "./style";

export type BodyProps = {
    styleProvider?: boolean; // 默认共享极速样式；外部原生 StyleProvider 配置时设为 false
    loading?: boolean;//是否加载状态
    space?: boolean;//是否开启间距
    animation?: boolean;//动画
    style?: any;//样式
    className?: any;//样式名
    children?: any;//子内容
};

const BodyContent: React.FC<BodyProps> = React.memo(({
    children, loading, style, className, space = true, animation = true,
}) => {
    const {styles: {body, load, gutter}, cx} = useStyles();

    return <App>
        {loading ? (
            <Spin size="large" className={load}/>
        ) : (
            <Layout style={style}>
                <div className={cx("ant-layout-body", className || body)}>
                    <Animation animate={animation ? Animate.FadeUp : Animate.None}>
                        {space ? (
                            <Space orientation="vertical" size="middle" className={gutter}>
                                {children}
                            </Space>
                        ) : children}
                    </Animation>
                </div>
            </Layout>
        )}
    </App>;
});

const Body: React.FC<BodyProps> = React.memo(({styleProvider, ...props}) => (
    <StyleProvider enabled={styleProvider}>
        <BodyContent {...props}/>
    </StyleProvider>
));

export default Body;
