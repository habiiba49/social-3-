export interface CreatePostDto {
    content: string, 
    allowComments? :boolean
}

export interface UpdatePostDto {
    content?: string, 
     allowComments? :boolean
}