import Statment from "@/models/Statment";
import createError from "@/service/createError";

export default async (userID) => {
  try {
    const statmentsCount = await Statment.countDocuments({ users: userID });
    if (!statmentsCount) {
      throw createError(400, "No such statments");
    }
    const uncomplitedStatments = await Statment.countDocuments({
      users: userID,
      complitedVar: 0,
    });
    const halfUncomplitedStatments = await Statment.countDocuments({
      users: userID,
      complitedVar: 1,
    });
    return { statmentsCount, uncomplitedStatments, halfUncomplitedStatments };
  } catch (err) {
    console.log(err);

    throw err;
  }
};
