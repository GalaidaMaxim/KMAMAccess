import { Typography, Box, Paper, Grid } from "@mui/material";
import { Outlet } from "@/components/Outlet/Outlet";
import { Drawer } from "@/components/Drawer/Drawer";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { enableLoading, disableLoading } from "@/redux/slises";
import { useUser } from "@/redux/selectors";
import { getUserStatistic } from "@/service/api";
import { getToken } from "@/service/storage";

export default function MainPage() {
  const [stat, setStat] = useState(null);
  const user = useUser();
  const dispatch = useDispatch();
  useEffect(() => {
    const token = getToken();
    (async () => {
      dispatch(enableLoading());

      try {
        const result = await getUserStatistic(token);
        console.log(result);

        setStat(result);
      } catch (err) {
        console.log(err);
      }
      dispatch(disableLoading());
    })();
  }, [dispatch]);
  return (
    <Outlet closed={true}>
      <Drawer>
        {user && (
          <Box padding={2}>
            <Typography variant="h1">{`${user?.sername} ${user?.name} ${user?.secondName}`}</Typography>
            <Box marginTop={2}>
              <Typography variant="h3">{`Відомості`}</Typography>
              <Box display={"flex"} gap={2} alignItems={"center"} marginTop={2}>
                <Typography variant="body2">{`Створені`}</Typography>
                <Typography variant="body1">{stat?.statmentsCount}</Typography>
              </Box>
              <Box display={"flex"} gap={2} alignItems={"center"} marginTop={1}>
                <Typography variant="body2">{`Незаповнені`}</Typography>
                <Typography variant="body1">
                  {stat?.uncomplitedStatments}
                </Typography>
              </Box>
              <Box display={"flex"} gap={2} alignItems={"center"} marginTop={1}>
                <Typography variant="body2">{`Частвоко заповнені`}</Typography>
                <Typography variant="body1">
                  {stat?.halfUncomplitedStatments}
                </Typography>
              </Box>
              <Box marginTop={10}>
                <Typography variant="h3">
                  Шановні викладачі! У додатку впроваджено певні зміни.
                </Typography>

                <Box mt={1}>
                  <Typography>
                    Тепер додаток автоматично визначає ступінь заповненості
                    відомостей.
                  </Typography>
                </Box>

                <Box mt={1}>
                  <Typography>
                    Відомість вважається повністю заповненою лише за умови, що
                    всім здобувачам виставлено оцінки або зазначено перездачу.
                  </Typography>
                </Box>

                <Box mt={3}>
                  <Typography>
                    Також змінено кольорове позначення відомостей. Тепер:
                  </Typography>
                </Box>

                <Box mt={1}>
                  <Typography>Білий — відомість не заповнена</Typography>
                </Box>

                <Box mt={1}>
                  <Typography>Жовтий — відомість заповнена частково</Typography>
                </Box>

                <Box mt={1}>
                  <Typography>
                    Зелений — відомість заповнена повністю
                  </Typography>
                </Box>

                <Box mt={3}>
                  <Typography>
                    Будь ласка, враховуйте, що з окремих дисциплін може бути
                    призначено декількох викладачів-екзаменаторів. Тому не
                    хвилюйтеся, якщо ви не маєте можливості самостійно заповнити
                    такі відомості повністю.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Drawer>
    </Outlet>
  );
}
