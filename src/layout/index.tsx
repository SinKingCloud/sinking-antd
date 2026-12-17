import React, {forwardRef} from "react";
import "dayjs/locale/zh-cn.js";
import {StyleProvider} from "../theme";
import SkLayout, {type LayoutProps, type SinKingRef} from "./sinking";

export {default as Body} from "./body";
export {default as Footer} from "./footer";
export {default as Header} from "./header";
export {default as Sider} from "./sider";
export type {LayoutProps, SinKingRef} from "./sinking";

const Layout: React.FC<LayoutProps> = forwardRef<SinKingRef, LayoutProps>((props, ref) => (
    <StyleProvider enabled={props.styleProvider}>
        <SkLayout ref={ref} {...props}/>
    </StyleProvider>
));

export default Layout;
