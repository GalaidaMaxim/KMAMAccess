import { Outlet } from "@/components/Outlet/Outlet";
import { Drawer } from "@/components/Drawer/Drawer";
import { getToken } from "@/service/storage";
import { useState, useEffect } from "react";
import { getStatments } from "@/service/api";
import { enableLoading, disableLoading } from "@/redux/slises";
import { useDispatch } from "react-redux";
import { StatmentsList } from "@/components/StatmentsList/StatmentsList";
import { Box } from "@mui/material";
import { CourseSelector } from "@/components/CourseSelector/CourseSelector";
import { LevelSelector } from "@/components/LevelSelector/LevelSelector";
import { useCource, useSorting } from "@/redux/selectors";
import { useLevel } from "@/redux/selectors";

export default function Statments() {
  const [statments, setStatments] = useState([]);
  const dispatch = useDispatch();
  const course = useCource();
  const level = useLevel();
  useEffect(() => {
    (async () => {
      dispatch(enableLoading());
      try {
        const result = await getStatments(getToken());
        if (!result) {
          throw new Error("Statments loading error");
        }
        setStatments(result);
      } catch (err) {
        console.log(err);
      }
      dispatch(disableLoading());
    })();
  }, [dispatch]);

  let filteredStatments = statments;

  if (course) {
    filteredStatments = statments.filter((item) => item.course === course);
  }
  if (level && level !== "All") {
    filteredStatments = statments.filter((item) => item.level === level);
  }

  console.log(statments);

  return (
    <Outlet closed={true}>
      <Drawer>
        <Box padding={"20px"}>
          <h2>Відомості</h2>
          <Box display={"flex"} gap={5}>
            <CourseSelector enableAll />
            <LevelSelector />
          </Box>
          <StatmentsList list={filteredStatments} />
        </Box>
      </Drawer>
    </Outlet>
  );
}
