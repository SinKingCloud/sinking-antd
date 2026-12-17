import {createStyles, css} from "antd-style";

const useStyles = createStyles({
    body: css`
        padding: 10px;
    `,
    load: css({
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "80vh",
    }),
    gutter: css({
        display: "flex"
    }),
});

export default useStyles;
