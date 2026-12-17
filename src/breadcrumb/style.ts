import {createStyles} from "antd-style";

const useStyles = createStyles(({token}) => {
    return {
        bread: {
            backgroundColor: token?.colorBgContainer,
            padding: "5px 15px 5px 15px",
            fontSize: "12px",
        },
        breadStyle: {
            color: "rgb(156, 156, 156)",
            cursor: "pointer"
        },
    };
});

export default useStyles;
