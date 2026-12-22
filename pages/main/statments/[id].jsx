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
import { toast } from "react-toastify";
import { getStatmentByID, patchStatment } from "@/service/api";
import { useRouter } from "next/router";
import { FillStatment } from "@/components/FillStatment/FillStatment";
import { updateStudentPyParams } from "@/service/api";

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
  const [updateAwait, setUpdateAwait] = useState(null);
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

  const saveStudent = async (id) => {
    const students = statment.students;
    const subject = statment.subject;
    if (updateAwait) {
      clearTimeout(updateAwait);
      setUpdateAwait(null);
    }
    dispatch(enableLoading());
    try {
      await updateStudentPyParams(
        getToken(),
        id,
        students
          .find((item) => item._id === id)
          .subjects.find((item) => item._id === subject._id),
      );
      await saveComplited();
      toast("Студент оновлений", { type: "success" });
    } catch (err) {
      toast("Помилка", { type: "error" });

      console.log(err);
    }
    dispatch(disableLoading());
  };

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
                  saveStudent={saveStudent}
                  updateAwait={updateAwait}
                  setUpdateAwait={setUpdateAwait}
                />
              </Box>
            </>
          )}
        </Box>
      </Drawer>
    </Outlet>
  );
}
