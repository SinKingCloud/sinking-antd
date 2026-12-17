import {createStyles, css} from "antd-style";

const useStyles = createStyles({
    box: css({
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
    }),
    right: css`z-index: 2;`,
    left: css`z-index: 2;`,
});

export default useStyles;
