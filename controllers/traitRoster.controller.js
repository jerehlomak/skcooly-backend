const prisma = require('../db/prisma');
const { StatusCodes } = require('http-status-codes');
const CustomError = require('../errors');

// Class roster for trait (Affective / Psychomotor) entry. Unlike the scores roster this is NOT
// narrowed by subject category or elective allocation — traits are rated per student per class,
// so every active student in the class for the requested term must appear.
const getTraitRoster = async (req, res) => {
    const { classId, term, academicYear } = req.query;
    if (!classId || !term || !academicYear) {
        throw new CustomError.BadRequestError('Please provide classId, term, and academicYear');
    }
    const schoolId = req.user.schoolId;

    const cls = await prisma.class.findFirst({
        where: { id: classId, schoolId },
        select: { level: true, sectionId: true }
    });
    if (!cls) throw new CustomError.NotFoundError(`No class found with id: ${classId}`);

    // Same category resolution as the scores roster, so trait configs resolve identically.
    let category = cls.level;
    if (cls.sectionId) {
        category = cls.sectionId;
    } else {
        const classLevelRec = await prisma.classLevel.findFirst({ where: { schoolId, name: cls.level } });
        if (classLevelRec && classLevelRec.category) category = classLevelRec.category;
        const sec = await prisma.section.findFirst({
            where: { schoolId, name: { contains: category, mode: 'insensitive' } }
        });
        if (sec) category = sec.id;
    }

    const ids = new Set();
    const termRecord = await prisma.academicTerm.findFirst({
        where: { schoolId, name: term, session: { name: academicYear } }
    });
    const results = await prisma.studentResult.findMany({
        where: { schoolId, classId, term, academicYear },
        select: { studentProfileId: true }
    });
    results.forEach(r => ids.add(r.studentProfileId));
    if (termRecord) {
        const enrollments = await prisma.studentTermEnrollment.findMany({
            where: { schoolId, academicTermId: termRecord.id, classId },
            select: { studentProfileId: true }
        });
        enrollments.forEach(e => ids.add(e.studentProfileId));
    }

    const include = { user: { select: { name: true } } };
    const students = ids.size > 0
        ? await prisma.studentProfile.findMany({ where: { id: { in: [...ids] }, status: 'Active', isDeleted: false }, include })
        : [];

    // The current class list only applies to the active term (history stays isolated).
    const currentSession = await prisma.academicSession.findFirst({ where: { schoolId, isCurrent: true, isDeleted: false } });
    const currentTerm = await prisma.academicTerm.findFirst({ where: { schoolId, sessionId: currentSession?.id, isActive: true } });
    if (currentSession?.name === academicYear && currentTerm?.name === term) {
        const have = new Set(students.map(s => s.id));
        const current = await prisma.studentProfile.findMany({ where: { classId, status: 'Active', isDeleted: false, schoolId }, include });
        current.forEach(s => { if (!have.has(s.id)) students.push(s); });
    }

    students.sort((a, b) => a.user.name.localeCompare(b.user.name));
    res.status(StatusCodes.OK).json({
        category,
        students: students.map(s => ({
            studentProfileId: s.id,
            admissionNo: s.admissionNo,
            name: s.user.name,
            gender: s.gender,
        }))
    });
};

module.exports = { getTraitRoster };
