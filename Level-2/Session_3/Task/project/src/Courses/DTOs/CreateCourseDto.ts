import {IsString, IsNotEmpty, IsInt, Min} from 'class-validator';

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    readonly title: string

    @IsString()
    @IsNotEmpty()
    readonly description: string

    @IsString()
    @IsNotEmpty()
    readonly instructor: string
    
    @IsString()
    @IsNotEmpty()
    readonly category: string

    @IsInt()
    @Min(1)
    readonly duration: number
}