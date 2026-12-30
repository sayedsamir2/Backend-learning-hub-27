import { IsNotEmpty, IsNumber, IsString } from "class-validator"

export class CreateLessonDto {
    @IsString()
    @IsNotEmpty()
    readonly title: string

    @IsString()
    @IsNotEmpty()
    readonly content: string
    
    @IsNumber()
    @IsNotEmpty()
    readonly order: number
}