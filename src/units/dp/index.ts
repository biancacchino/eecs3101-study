import type { UnitContent } from '../types'
import Lesson from './lesson.mdx'
import Practice from './practice.mdx'
import Cheatsheet from './cheatsheet.mdx'
import { quiz } from './quiz'
import { cards } from './cards'

const unit: UnitContent = { Lesson, Practice, Cheatsheet, quiz, cards }
export default unit
