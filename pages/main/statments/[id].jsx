import { Outlet } from "@/components/Outlet/Outlet";
import { Drawer } from "@/components/Drawer/Drawer";
import { getToken } from "@/service/storage";
import { useState, useEffect } from "react";
import { enableLoading, disableLoading } from "@/redux/slises";
import { useDispatch } from "react-redux";
import {
  Box,
  Table,
  TableCell,
  TableRow,
  TableBody,
  Switch,
  Typography,
} from "@mui/material";
import { getStatmentByID, patchStatment } from "@/service/api";
import { useRouter } from "next/router";
import { FillStatment } from "@/components/FillStatment/FillStatment";

const InfoCells = ({ name, value }) => {
  return (
    <TableRow>
      <TableCell>{name}</TableCell>
      <TableCell>{value}</TableCell>
    </TableRow>
  );
};

export default function Statments() {
  const [statment, setStatment] = useState(null);
  const dispatch = useDispatch();
  const router = useRouter();
  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    (async () => {
      dispatch(enableLoading());

      try {
        const result = await getStatmentByID(getToken(), router.query.id);
        console.log(result);

        setStatment(result);
      } catch (err) {
        console.log(err);
      }
      dispatch(disableLoading());
    })();
  }, [router.isReady, router.query, dispatch]);

  const updateCount = () => {
    if (!statment) {
      return;
    }
    const count = statment.students.filter((student) => {
      const semester = student.subjects.find(
        (item) => item._id.toString() === statment.subject._id.toString(),
      )?.semesters[statment.semester - 1];

      return semester.mark || semester.reDelivery;
    }).length;
    return count;
  };

  const setStudentMark = (
    studentID,
    subjectID,
    semester,
    callback = () => {},
  ) => {
    return (event) => {
      setStatment((prev) => {
        const students = [...prev.students];
        students
          .find((item) => item._id === studentID)
          .subjects.find((item) => item._id === subjectID).semesters[
          semester - 1
        ].mark = event.target.value;
        return { ...prev, students };
      });
      callback(studentID);
    };
  };

  const onComplite = async ({ target }) => {
    dispatch(enableLoading());
    const token = getToken();
    try {
      await patchStatment(token, statment._id, { complited: target.checked });
      setStatment((prev) => {
        const obj = { ...prev };
        obj.complited = !obj.complited;
        return obj;
      });
    } catch (err) {
      console.log(err);
    }
    dispatch(disableLoading());
  };

  const saveComplited = async () => {
    const count = updateCount();
    dispatch(enableLoading());
    const token = getToken();
    try {
      let complitedVar = 0;
      if (count === 0) {
        complitedVar = 0;
      } else if (count === statment.students.length) {
        complitedVar = 2;
      } else if (count < statment.students.length) {
        complitedVar = 1;
      }
      console.log(complitedVar);

      await patchStatment(token, statment._id, { complitedVar });
    } catch (err) {
      console.log(err);
    }
    dispatch(disableLoading());
  };

  const setStudentRedelivery = (
    studentID,
    subjectID,
    semester,
    callback = () => {},
  ) => {
    return (event) => {
      setStatment((prev) => {
        const students = [...prev.students];
        students
          .find((item) => item._id === studentID)
          .subjects.find((item) => item._id === subjectID).semesters[
          semester - 1
        ].reDelivery = event.target.checked;
        return { ...prev, students };
      });
      callback(studentID);
    };
  };

  return (
    <Outlet closed={true}>
      <Drawer>
        <Box padding={"20px"}>
          {statment && (
            <>
              <h2>{statment.subject.name}</h2>
              <Box>
                <Table>
                  <TableBody>
                    <InfoCells
                      name="Освітній ступінь"
                      value={statment.educationPlan.level}
                    />
                    <InfoCells name="Курс" value={statment.course} />
                    <InfoCells
                      name="профілізація"
                      value={statment.department.name}
                    />
                  </TableBody>
                </Table>
              </Box>
              <Box>
                <h3>Студенти</h3>
                <FillStatment
                  semester={statment.semester}
                  subject={statment.subject}
                  students={statment.students}
                  setStudentsMark={setStudentMark}
                  setStudentRedelivery={setStudentRedelivery}
                  setStatmentCount={saveComplited}
                />
                <Box marginTop={2}>
                  <Typography>Відомість заповнена</Typography>
                  <Switch onChange={onComplite} checked={statment.complited} />
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Drawer>
    </Outlet>
  );
}
