import {
  errorBookFilterOptions,
  getQuestionAnalysis,
  getReportDetail,
  getStudentProfile,
  listErrors,
  listHelpArticles,
  listReports,
  listTasks,
  reportFilterOptions,
  taskFilterOptions,
} from '../data/student.js'

export function buildStudentSeedResources() {
  const reportList = listReports().list

  return {
    reportFilterOptions,
    reportListData: reportList,
    reportDetailData: Object.fromEntries(reportList.map(item => [item.id, getReportDetail(item.id)])),
    questionAnalysisData: Object.fromEntries(reportList.map(item => [item.id, getQuestionAnalysis(item.id)])),
    errorBookFilterOptions,
    errorQuestionListData: listErrors().list,
    taskFilterOptions,
    taskListData: listTasks().list,
    studentProfile: getStudentProfile(),
    helpArticles: listHelpArticles(),
  }
}
