import {createStyles, css} from "antd-style";

const useStyles = createStyles({
    fadeInUp: css`
        @keyframes fadeInUp {
            0% {
                opacity: 0;
                transform: translateY(20px);
            }
            100% {
                opacity: 1;
                transform: translateY(0);
            }
        }
        animation-name: fadeInUp;
        animation-duration: 0.5s;
    `,
    fadeInDown: css`
        @keyframes fadeInDown {
            0% {
                opacity: 0;
                transform: translateY(-20px);
            }
            100% {
                opacity: 1;
                transform: translateY(0);
            }
        }
        animation-name: fadeInDown;
        animation-duration: 0.5s;
    `,
} as Record<string, ReturnType<typeof css>>);

export default useStyles;
