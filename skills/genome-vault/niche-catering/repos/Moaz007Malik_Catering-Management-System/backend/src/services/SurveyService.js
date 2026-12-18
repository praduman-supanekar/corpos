import Survey from '../models/Survey.js';
import SurveyResponse from '../models/SurveyResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { getSurveyTemplates } from '../config/definitions.js';

class SurveyService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.status) filter.status = query.status;
    const [data, total] = await Promise.all([
      Survey.find(filter).populate('createdBy', 'firstName lastName').skip(skip).limit(limit).sort('-createdAt').lean(),
      Survey.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const survey = await Survey.findById(id).lean();
    if (!survey) throw Object.assign(new Error('Survey not found'), { statusCode: 404 });
    return survey;
  }

  async create(data, userId) {
    return Survey.create({ ...data, createdBy: userId });
  }

  async createFromTemplate(templateId, overrides, userId) {
    const templates = getSurveyTemplates().templates;
    const template = templates.find((t) => t.id === templateId);
    if (!template) throw Object.assign(new Error('Template not found'), { statusCode: 404 });
    return Survey.create({
      title: overrides.title || template.name,
      description: overrides.description || template.description,
      templateId,
      questions: template.questions,
      ...overrides,
      createdBy: userId,
    });
  }

  async update(id, data) {
    return Survey.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async delete(id) {
    return Survey.findByIdAndDelete(id).lean();
  }

  async submitResponse(surveyId, userId, answers) {
    const survey = await Survey.findById(surveyId);
    if (!survey || survey.status !== 'active') throw Object.assign(new Error('Survey not available'), { statusCode: 400 });
    return SurveyResponse.create({ surveyId, userId: survey.isAnonymous ? undefined : userId, answers });
  }

  async getResponses(surveyId, query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { surveyId };
    const [data, total] = await Promise.all([
      SurveyResponse.find(filter).populate('userId', 'firstName lastName').skip(skip).limit(limit).sort('-submittedAt').lean(),
      SurveyResponse.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getAnalytics(surveyId) {
    const responses = await SurveyResponse.find({ surveyId }).lean();
    const survey = await Survey.findById(surveyId).lean();
    if (!survey) throw Object.assign(new Error('Survey not found'), { statusCode: 404 });

    const analytics = { totalResponses: responses.length, questions: {} };
    for (const q of survey.questions) {
      const answers = responses.map((r) => r.answers.find((a) => a.questionId === q.id)?.value).filter((v) => v !== undefined);
      if (q.type === 'rating' || q.type === 'nps') {
        const nums = answers.map(Number).filter((n) => !isNaN(n));
        analytics.questions[q.id] = {
          type: q.type,
          average: nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : 0,
          distribution: nums,
        };
      } else if (q.type === 'single_choice' || q.type === 'emoji_feedback') {
        const counts = {};
        answers.forEach((a) => { counts[a] = (counts[a] || 0) + 1; });
        analytics.questions[q.id] = { type: q.type, distribution: counts };
      } else {
        analytics.questions[q.id] = { type: q.type, responses: answers.length };
      }
    }
    return analytics;
  }

  getTemplates() {
    return getSurveyTemplates();
  }
}

export default new SurveyService();
